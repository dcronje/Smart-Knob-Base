#include <stdio.h>
#include <string.h>
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "esp_log.h"
#include "esp_timer.h"
#include "driver/gpio.h"
#include "app/services/simplefoc_motor_service.h"
#include "app/services/temperature_monitor_service.h"
#include "app/services/uart_communication_service.h"
#include "app/services/event_dispatcher_service.h"
#include "constants.h"

static const char* TAG = "SimpleFOC_Main";

// Global services
static SimpleFOCMotorService* motor_service = nullptr;
static TemperatureMonitorService* temp_service = nullptr;
static UartCommunicationService* uart_service = nullptr;
static EventDispatcherService* event_dispatcher = nullptr;

// Services are now created and managed directly in main()

// Simple LED blink task for status indication
void led_status_task(void* arg) {
    ESP_LOGI(TAG, "LED status task started");
    
    // Configure LED GPIO
    gpio_config_t led_config = {};
    led_config.pin_bit_mask = (1ULL << LED_GPIO_PIN);
    led_config.mode = GPIO_MODE_OUTPUT;
    led_config.pull_up_en = GPIO_PULLUP_DISABLE;
    led_config.pull_down_en = GPIO_PULLDOWN_DISABLE;
    led_config.intr_type = GPIO_INTR_DISABLE;
    gpio_config(&led_config);
    
    // Blink LED to show system is running
    while (1) {
        gpio_set_level((gpio_num_t)LED_GPIO_PIN, 1);
        vTaskDelay(pdMS_TO_TICKS(500));
        gpio_set_level((gpio_num_t)LED_GPIO_PIN, 0);
        vTaskDelay(pdMS_TO_TICKS(500));
    }
}

extern "C" void app_main(void) {
    ESP_LOGI(TAG, "🚀 Starting Smart Knob with SimpleFOC...");
    
    // Initialize GPIO for fault monitoring
    gpio_config_t fault_config = {};
    fault_config.pin_bit_mask = (1ULL << MOTOR_FAULT_GPIO);
    fault_config.mode = GPIO_MODE_INPUT;
    fault_config.pull_up_en = GPIO_PULLUP_DISABLE;
    fault_config.pull_down_en = GPIO_PULLDOWN_DISABLE;
    fault_config.intr_type = GPIO_INTR_DISABLE;
    gpio_config(&fault_config);
    
    ESP_LOGI(TAG, "✅ System initialized");
    
    // ===== STEP 1: Create all services =====
    ESP_LOGI(TAG, "Creating services...");
    
    // Create UART service
    uart_service = new UartCommunicationService();
    if (!uart_service) {
        ESP_LOGE(TAG, "Failed to create UART service");
        return;
    }
    
    // Create motor service
    SimpleFOCMotorService::Config motor_cfg = {
        .loop_hz = 1000,
        .friction = 0.02f,
        .torque_limit = 0.90f,
        .start_offset = 0.0f,
        .pole_pairs = 7,
        .voltage_limit = 5.0f,
        .max_torque = 5.0f
    };
    motor_service = new SimpleFOCMotorService(motor_cfg);
    if (!motor_service) {
        ESP_LOGE(TAG, "Failed to create motor service");
        return;
    }
    
    // Create temperature service
    TemperatureMonitorService::Config temp_cfg = {
        .check_interval_ms = 1000,
        .warning_threshold = 40.0f,
        .critical_threshold = 50.0f,
        .cooldown_threshold = 35.0f
    };
    temp_service = new TemperatureMonitorService(temp_cfg);
    if (!temp_service) {
        ESP_LOGE(TAG, "Failed to create temperature service");
        return;
    }
    
    // ===== STEP 2: Initialize all services =====
    ESP_LOGI(TAG, "Initializing services...");
    
    esp_err_t ret = uart_service->initialize();
    if (ret != ESP_OK) {
        ESP_LOGE(TAG, "Failed to initialize UART service: %s", esp_err_to_name(ret));
        return;
    }
    
    ret = motor_service->initialize();
    if (ret != ESP_OK) {
        ESP_LOGE(TAG, "Failed to initialize motor service: %s", esp_err_to_name(ret));
        return;
    }
    
    ret = temp_service->initialize();
    if (ret != ESP_OK) {
        ESP_LOGE(TAG, "Failed to initialize temperature service: %s", esp_err_to_name(ret));
        return;
    }
    
    // ===== STEP 3: Link services =====
    ESP_LOGI(TAG, "Linking services...");
    
    // Connect temperature queue to motor service
    QueueHandle_t temp_queue = temp_service->getTemperatureQueue();
    motor_service->setTemperatureQueue(temp_queue);
    ESP_LOGI(TAG, "Temperature queue connected to motor service");
    
    // ===== STEP 4: Create event dispatcher =====
    event_dispatcher = new EventDispatcherService(uart_service, motor_service, temp_service);
    if (!event_dispatcher) {
        ESP_LOGE(TAG, "Failed to create event dispatcher");
        return;
    }
    
    ret = event_dispatcher->initialize();
    if (ret != ESP_OK) {
        ESP_LOGE(TAG, "Failed to initialize event dispatcher: %s", esp_err_to_name(ret));
        return;
    }
    
    // ===== STEP 5: Start services in correct order =====
    ESP_LOGI(TAG, "Starting services...");
    
    // Start UART service first (needed for communication)
    ret = uart_service->startService();
    if (ret != ESP_OK) {
        ESP_LOGE(TAG, "Failed to start UART service: %s", esp_err_to_name(ret));
        return;
    }
    
    // Start event dispatcher second (needed to handle motor events)
    ret = event_dispatcher->startService();
    if (ret != ESP_OK) {
        ESP_LOGE(TAG, "Failed to start event dispatcher: %s", esp_err_to_name(ret));
        return;
    }
    
    // ===== STEP 6: Set up UART callbacks =====
    ESP_LOGI(TAG, "Setting up UART callbacks...");
    
    uart_service->setHapticsConfigCallback([](const SimpleHapticsConfig& config) {
        ESP_LOGI(TAG, "Received haptics config: id='%s', angle=%.1f, detents=%d", 
                 config.config_id, config.angle, config.detent_count);
        // Convert simple config to our Haptics struct and apply
        if (motor_service) {
            ESP_LOGI(TAG, "Converting simple config to Haptics struct...");
            Haptics haptics = {
                .configId = std::string(config.config_id),
                .angle = config.angle,
                .detentCount = std::optional<int>(config.detent_count),
                .snapDetents = std::nullopt,
                .strength = std::optional<float>(config.strength),
                .firstEndStop = (config.first_end_stop >= 0.0f) ? std::optional<float>(config.first_end_stop) : std::nullopt,
                .secondEndStop = (config.second_end_stop >= 0.0f) ? std::optional<float>(config.second_end_stop) : std::nullopt,
                .globalAngleRevolutionsOffset = std::nullopt,
            };
            ESP_LOGI(TAG, "Calling motor_service->setHaptics...");
            bool result = motor_service->setHaptics(haptics);
            ESP_LOGI(TAG, "setHaptics returned: %s", result ? "SUCCESS" : "FAILED");
        } else {
            ESP_LOGE(TAG, "motor_service is null!");
        }
    });
    
    uart_service->setLightingConfigCallback([](const void* config) {
        ESP_LOGI(TAG, "Received lighting config (simple protocol)");
        // TODO: Implement lighting control
    });
    
    uart_service->setTemperatureConfigCallback([](const void* config) {
        ESP_LOGI(TAG, "Received temperature config (simple protocol)");
        // TODO: Implement temperature control
    });
    
    uart_service->setHapticEventCallback([](const void* event) {
        ESP_LOGI(TAG, "Received haptic event (simple protocol)");
        // TODO: Implement haptic event (brief tick)
    });
    
    uart_service->setLightEventCallback([](const void* event) {
        ESP_LOGI(TAG, "Received light event (simple protocol)");
        // TODO: Implement light event (brief flash)
    });
    
    // Set up callback to get current haptics config
    uart_service->setGetCurrentHapticsCallback([]() -> SimpleHapticsConfig {
        if (motor_service) {
            Haptics currentHaptics = motor_service->getCurrentHaptics();
            return uart_service->convertHapticsToSimple(currentHaptics);
        } else {
            // Fallback if motor service not available
            SimpleHapticsConfig fallbackConfig = {
                .config_id = "FALLBACK_CFG",
                .angle = 180.0f,
                .detent_count = 8,
                .strength = 1.0f,
                .first_end_stop = -1.0f,
                .second_end_stop = -1.0f
            };
            return fallbackConfig;
        }
    });

    // Start motor service third (generates events that need dispatcher)
    ret = motor_service->startService();
    if (ret != ESP_OK) {
        ESP_LOGE(TAG, "Failed to start motor service: %s", esp_err_to_name(ret));
        return;
    }
    
    // Start temperature service last
    ret = temp_service->startService();
    if (ret != ESP_OK) {
        ESP_LOGE(TAG, "Failed to start temperature service: %s", esp_err_to_name(ret));
        return;
    }
    
    // ===== STEP 7: Configure motor with initial haptics =====
    ESP_LOGI(TAG, "Configuring motor with initial haptics...");
    
    Haptics haptics = {
        .configId = "START_CFG_",
        .angle = 180.0f,
        .detentCount = 64,
        .snapDetents = std::nullopt,
        .strength = 2.0f,
        .firstEndStop = std::nullopt,
        .secondEndStop = std::nullopt,
        .globalAngleRevolutionsOffset = std::nullopt,
    };
    motor_service->setHaptics(haptics);
    
    // ===== STEP 8: Send system startup event =====
    ESP_LOGI(TAG, "🚀 Sending SystemStartupEvent...");
    // Simple protocol: send startup event with no data
    uart_service->sendSimpleEvent(MSG_TYPE_SYSTEM_STARTUP_EVENT, nullptr, 0);
    ESP_LOGI(TAG, "✅ SystemStartupEvent sent successfully");
    
    // ===== STEP 9: Create LED status task =====
    xTaskCreatePinnedToCore(
        led_status_task,
        "led_status",
        4096,
        nullptr,
        3,  // Lowest priority
        nullptr,
        1   // Core 1
    );
    
    ESP_LOGI(TAG, "🎯 All services started successfully!");
    
    // ===== STEP 10: Main monitoring loop =====
    uint32_t poll_count = 0;
    bool last_fault_state = false;
    
    while (1) {
        vTaskDelay(pdMS_TO_TICKS(100));
        
        // Check fault pin
        bool current_fault_state = gpio_get_level((gpio_num_t)MOTOR_FAULT_GPIO);
        
        if (current_fault_state != last_fault_state) {
            ESP_LOGW(TAG, "FAULT_PIN %s", current_fault_state ? "HIGH" : "LOW");
            last_fault_state = current_fault_state;
        }
        
        // Periodic status logging
        if (++poll_count % 200 == 0) { // Every 20 seconds
            ESP_LOGI(TAG, "Poll %lu: GPIO %d = %s", 
                     poll_count, MOTOR_FAULT_GPIO, 
                     current_fault_state ? "HIGH" : "LOW");
        }
    }
}
