#include <stdio.h>
#include <string.h>
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "esp_log.h"
#include "esp_timer.h"
#include "driver/gpio.h"
#include "app/services/simplefoc_motor_service.h"
#include "constants.h"

static const char* TAG = "SimpleFOC_Main";

// Global services
static SimpleFOCMotorService* motor_service = nullptr;

// Motor service task
void motor_service_task(void* arg) {
    ESP_LOGI(TAG, "Motor service task started");
    
    // Initialize motor service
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
        vTaskDelete(nullptr);
        return;
    }
    
    // Initialize motor
    esp_err_t ret = motor_service->initialize();
    if (ret != ESP_OK) {
        ESP_LOGE(TAG, "Failed to initialize motor service: %s", esp_err_to_name(ret));
        vTaskDelete(nullptr);
        return;
    }
    
    // Start motor service
    ret = motor_service->start(8, 0); // Priority 8, Core 0
    if (ret != ESP_OK) {
        ESP_LOGE(TAG, "Failed to start motor service: %s", esp_err_to_name(ret));
        vTaskDelete(nullptr);
        return;
    }
    
    ESP_LOGI(TAG, "Motor service started successfully");

    // motor_service->setDetentCount(90);    // 30° spacing - coarse for testing strong haptics
    // motor_service->setOffsetAngle(0.0f);
    Haptics haptics = {
        .angle = 180.0f,
        .detentCount = 10,
        .snapDetents = true,
        .strength = 2.0f,
        // .firstEndStop = 90.0f,
        // .secondEndStop = 270.0f,
    };
    motor_service->setHaptics(haptics);
    // Note: setDetentCount() now auto-configures strength and window for stability
    
    // Keep task alive
    while (1) {
        vTaskDelay(pdMS_TO_TICKS(1000));
        
        // Task health monitoring
        static uint32_t iteration = 0;
        if (++iteration % 10 == 0) {
            ESP_LOGI(TAG, "Motor service task running - iteration: %lu", iteration);
        }
    }
}

// Simple LED blink task for status indication
void led_status_task(void* arg) {
    ESP_LOGI(TAG, "LED status task started");
    
    // Configure LED GPIO
    gpio_config_t led_config = {
        .pin_bit_mask = (1ULL << LED_GPIO_PIN),
        .mode = GPIO_MODE_OUTPUT,
        .pull_up_en = GPIO_PULLUP_DISABLE,
        .pull_down_en = GPIO_PULLDOWN_DISABLE,
        .intr_type = GPIO_INTR_DISABLE
    };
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
    gpio_config_t fault_config = {
        .pin_bit_mask = (1ULL << MOTOR_FAULT_GPIO),
        .mode = GPIO_MODE_INPUT,
        .pull_up_en = GPIO_PULLUP_DISABLE,
        .pull_down_en = GPIO_PULLDOWN_DISABLE,
        .intr_type = GPIO_INTR_DISABLE
    };
    gpio_config(&fault_config);
    
    ESP_LOGI(TAG, "✅ System initialized");
    
    // Create motor service task
    xTaskCreatePinnedToCore(
        motor_service_task,
        "motor_service",
        8192,
        nullptr,
        7,
        nullptr,
        0
    );
    
    // Create LED status task
    xTaskCreatePinnedToCore(
        led_status_task,
        "led_status",
        4096,
        nullptr,
        5,
        nullptr,
        0
    );
    
    ESP_LOGI(TAG, "🎯 All services started - waiting for motor initialization...");
    
    // Main loop - monitor fault pin and log status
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
