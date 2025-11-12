#include <stdio.h>
#include <string.h>
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "esp_log.h"
#include "esp_timer.h"
#include "driver/gpio.h"
#include "esp_adc/adc_oneshot.h"
#include "app/services/simplefoc_motor_service.h"
#include "app/services/motor_monitor_service.h"
#include "app/services/communication_service.h"
#include "constants.h"

static const char* TAG = "SimpleFOC_Main";

// Global services
static SimpleFOCMotorService* motor_service = nullptr;
static MotorMonitorService* temp_service = nullptr;
static CommunicationService* uart_service = nullptr;

// LED event queue system
struct LEDEvent {
    int flash_count;
    int flash_duration_ms;
    uint32_t timestamp_ms;
};

static QueueHandle_t led_event_queue = nullptr;
static LEDEvent current_led_event = {0, 0, 0};
static bool led_event_active = false;
static int led_flash_counter = 0;
static uint32_t last_led_toggle_time = 0;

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

// LED event queue functions
void queueLEDEvent(int flash_count, int flash_duration_ms) {
    if (!led_event_queue) {
        ESP_LOGE(TAG, "LED event queue not initialized");
        return;
    }
    
    uint32_t now_ms = static_cast<uint32_t>(esp_timer_get_time() / 1000ULL);
    LEDEvent event = {
        .flash_count = flash_count,
        .flash_duration_ms = flash_duration_ms,
        .timestamp_ms = now_ms
    };
    
    BaseType_t result = xQueueSend(led_event_queue, &event, 0); // Non-blocking
    if (result == pdPASS) {
        ESP_LOGI(TAG, "Queued LED event: %d flashes, %dms each", flash_count, flash_duration_ms);
    } else {
        ESP_LOGW(TAG, "Failed to queue LED event (queue full)");
    }
}

void processLEDEvents() {
    if (!led_event_queue) {
        return;
    }
    
    uint32_t current_time = esp_timer_get_time() / 1000; // Convert to milliseconds
    
    // Process current LED event
    if (led_event_active) {
        static bool led_state = false;
        
        if (current_time - last_led_toggle_time >= current_led_event.flash_duration_ms) {
            // Toggle LED
            led_state = !led_state;
            gpio_set_level((gpio_num_t)LED_GPIO_PIN, led_state ? 1 : 0);
            last_led_toggle_time = current_time;
            
            if (!led_state) {
                // LED turned off, increment flash counter
                led_flash_counter++;
                if (led_flash_counter >= current_led_event.flash_count) {
                    // Event completed
                    led_event_active = false;
                    led_flash_counter = 0;
                    ESP_LOGI(TAG, "LED event completed (%d flashes)", current_led_event.flash_count);
                }
            }
        }
    }
    
    // Check for new LED events (non-blocking)
    LEDEvent new_event;
    if (xQueueReceive(led_event_queue, &new_event, 0) == pdPASS) {
        // Start new LED event
        current_led_event = new_event;
        led_event_active = true;
        led_flash_counter = 0;
        last_led_toggle_time = current_time;
        
        // Start with LED on
        gpio_set_level((gpio_num_t)LED_GPIO_PIN, 1);
        
        ESP_LOGI(TAG, "Started LED event: %d flashes, %dms each", 
                 new_event.flash_count, new_event.flash_duration_ms);
    }
}

extern "C" void app_main(void) {
    ESP_LOGI(TAG, "🚀 Starting Smart Knob with SimpleFOC...");
    
    // ===== Safe boot GPIO configuration =====
    // Configure motor driver EN and phase pins as outputs and drive low
    {
        uint64_t phase_mask = 0;
        phase_mask |= (1ULL << (gpio_num_t)BOARD_PINS.uh);
        phase_mask |= (1ULL << (gpio_num_t)BOARD_PINS.vh);
        phase_mask |= (1ULL << (gpio_num_t)BOARD_PINS.wh);
        phase_mask |= (1ULL << (gpio_num_t)BOARD_PINS.ul);
        phase_mask |= (1ULL << (gpio_num_t)BOARD_PINS.vl);
        phase_mask |= (1ULL << (gpio_num_t)BOARD_PINS.wl);

        gpio_config_t motor_out_cfg = {};
        motor_out_cfg.pin_bit_mask = phase_mask | (1ULL << (gpio_num_t)BOARD_PINS.en);
        motor_out_cfg.mode = GPIO_MODE_OUTPUT;
        motor_out_cfg.pull_up_en = GPIO_PULLUP_DISABLE;
        motor_out_cfg.pull_down_en = GPIO_PULLDOWN_DISABLE;
        motor_out_cfg.intr_type = GPIO_INTR_DISABLE;
        gpio_config(&motor_out_cfg);

        // Drive EN low (disabled) and all phases low
        gpio_set_level((gpio_num_t)BOARD_PINS.en, 0);
        gpio_set_level((gpio_num_t)BOARD_PINS.uh, 0);
        gpio_set_level((gpio_num_t)BOARD_PINS.vh, 0);
        gpio_set_level((gpio_num_t)BOARD_PINS.wh, 0);
        gpio_set_level((gpio_num_t)BOARD_PINS.ul, 0);
        gpio_set_level((gpio_num_t)BOARD_PINS.vl, 0);
        gpio_set_level((gpio_num_t)BOARD_PINS.wl, 0);
    }

    // Configure LED enable pin as output and keep disabled (low)
    {
        gpio_config_t led_en_cfg = {};
        led_en_cfg.pin_bit_mask = (1ULL << (gpio_num_t)BOARD_PINS.led_enable);
        led_en_cfg.mode = GPIO_MODE_OUTPUT;
        led_en_cfg.pull_up_en = GPIO_PULLUP_DISABLE;
        led_en_cfg.pull_down_en = GPIO_PULLDOWN_DISABLE;
        led_en_cfg.intr_type = GPIO_INTR_DISABLE;
        gpio_config(&led_en_cfg);
        gpio_set_level((gpio_num_t)BOARD_PINS.led_enable, 0);
    }

    // Configure fault/diagnostic input
    {
        gpio_config_t fault_config = {};
        fault_config.pin_bit_mask = (1ULL << (gpio_num_t)BOARD_PINS.diag);
        fault_config.mode = GPIO_MODE_INPUT;
        fault_config.pull_up_en = GPIO_PULLUP_DISABLE;
        fault_config.pull_down_en = GPIO_PULLDOWN_DISABLE;
        fault_config.intr_type = GPIO_INTR_DISABLE;
        gpio_config(&fault_config);
    }

    // ADC scaffolding for motor temp (IO9) and USB VBUS sense (IO18)
    // Note: Channel selection depends on ESP32-S3 GPIO-to-ADC mapping.
    // We'll set up oneshot units and defer actual reads to services.
    adc_oneshot_unit_handle_t adc1 = nullptr;
    {
        adc_oneshot_unit_init_cfg_t init_config1 = {};
        init_config1.unit_id = ADC_UNIT_1;
        adc_oneshot_new_unit(&init_config1, &adc1);
    }
    
    ESP_LOGI(TAG, "✅ System initialized");
    
    // ===== STEP 1: Create all services =====
    ESP_LOGI(TAG, "Creating services...");
    
    // Create UART service
    uart_service = new CommunicationService();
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
    MotorMonitorService::Config temp_cfg = {
        .check_interval_ms = 1000,
        .warning_threshold = 40.0f,
        .critical_threshold = 50.0f,
        .cooldown_threshold = 35.0f
    };
    temp_service = new MotorMonitorService(temp_cfg);
    if (!temp_service) {
        ESP_LOGE(TAG, "Failed to create temperature service");
        return;
    }
    
    // Create LED event queue
    led_event_queue = xQueueCreate(10, sizeof(LEDEvent)); // 10 events max
    if (!led_event_queue) {
        ESP_LOGE(TAG, "Failed to create LED event queue");
        return;
    }
    
    // Attach comms to motor so it can emit events directly via EventPublisher
    motor_service->attachCommunicationService(uart_service);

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
    
    // ===== STEP 4: Start services in correct order =====
    ESP_LOGI(TAG, "Starting services...");
    
    // Start UART service first (needed for communication)
    ret = uart_service->startService();
    if (ret != ESP_OK) {
        ESP_LOGE(TAG, "Failed to start UART service: %s", esp_err_to_name(ret));
        return;
    }
    
    // Event dispatcher removed; UART callbacks are set up directly below
    
    // ===== STEP 6: Set up UART callbacks =====
    ESP_LOGI(TAG, "Setting up UART callbacks...");

    // Wire temperature changes to motor enable/disable for thermal protection AND send UART events
    if (temp_service) {
        temp_service->setTemperatureChangeCallback([](float temperature, TemperatureStatus status) {
            // Thermal protection: enable/disable motor
            if (motor_service) {
                bool shouldEnable = (status != TEMP_CRITICAL);
                MotorConfig cfg = motor_service->getCurrentMotorConfig();
                if (cfg.enabled != shouldEnable) {
                    cfg.enabled = shouldEnable;
                    motor_service->setMotorConfig(cfg);
                    ESP_LOGW(TAG, "Thermal %s at %.1f°C: motor %s",
                             (status == TEMP_CRITICAL ? "CRITICAL" : (status == TEMP_WARNING ? "WARNING" : "NORMAL")),
                             temperature,
                             shouldEnable ? "ENABLED" : "DISABLED");
                }
            }
            
            // Send temperature change event via UART
            if (uart_service) {
                // Build payload: [temperature (4 bytes float)][status (4 bytes uint32)]
                uint8_t payload[8];
                size_t offset = 0;
                
                // Temperature (float, 4 bytes, little-endian)
                memcpy(payload + offset, &temperature, 4);
                offset += 4;
                
                // Status (uint32, 4 bytes, little-endian)
                uint32_t statusValue = static_cast<uint32_t>(status);
                memcpy(payload + offset, &statusValue, 4);
                offset += 4;
                
                // Send via UART with medium priority
                uart_service->sendSimpleEventWithPriority(MSG_TYPE_TEMPERATURE_CHANGE_EVENT, payload, offset);
            }
        });
    }
    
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
                .snapDetents = std::optional<bool>(config.snap_detents),
                .strength = std::optional<float>(config.strength),
                .firstEndStop = (config.first_end_stop >= 0.0f) ? std::optional<float>(config.first_end_stop) : std::nullopt,
                .secondEndStop = (config.second_end_stop >= 0.0f) ? std::optional<float>(config.second_end_stop) : std::nullopt,
                .globalAngleRevolutionsOffset = (config.global_angle_revolutions_offset > 0) ? std::optional<int>(config.global_angle_revolutions_offset) : std::nullopt,
            };
            ESP_LOGI(TAG, "Calling motor_service->setHaptics...");
            bool result = motor_service->setHaptics(haptics);
            ESP_LOGI(TAG, "setHaptics returned: %s", result ? "SUCCESS" : "FAILED");

            // Send explicit success/failure response
            if (uart_service) {
                if (result) {
                    ESP_LOGI(TAG, "Sending haptics config success response...");
                    uart_service->sendHapticsConfigSuccess(config.config_id);
                    // Also send current config so frontend has the full config
                    uart_service->sendCurrentHapticsConfig();
                } else {
                    ESP_LOGE(TAG, "Sending haptics config failed response...");
                    uart_service->sendHapticsConfigFailed(config.config_id, "Failed to apply haptics configuration");
                }
            }

            // Emit configured event with applied configId so host can correlate
            if (uart_service) {
                const char* id = config.config_id;
                uint8_t id_len = static_cast<uint8_t>(strnlen(id, 32));
                uint8_t payload[33];
                payload[0] = id_len;
                if (id_len > 0) {
                    memcpy(&payload[1], id, id_len);
                }
                uart_service->sendSimpleEvent(MSG_TYPE_HAPTICS_CONFIGURED_EVENT, payload, 1 + id_len);
            }
        } else {
            ESP_LOGE(TAG, "motor_service is null!");
        }
    });
    
    uart_service->setMotorConfigCallback([](const SimpleMotorConfig& config) {
        ESP_LOGI(TAG, "Received motor config (simple protocol)");
        
        // Use the config directly (it's already a SimpleMotorConfig&)
        const SimpleMotorConfig& motorConfig = config;
        
        ESP_LOGI(TAG, "Applying motor config: enabled=%s, max_torque=%.2f, velocity_limit=%.2f, calibration_status=%s",
                 motorConfig.enabled ? "true" : "false", motorConfig.max_torque, motorConfig.velocity_limit,
                 motorConfig.calibration_status ? "calibrated" : "not calibrated");
        
        // Create MotorConfig structure for the service
        MotorConfig configStruct = {
            .enabled = motorConfig.enabled,
            .maxTorque = motorConfig.max_torque,
            .velocityLimit = motorConfig.velocity_limit,
            .calibrationStatus = motorConfig.calibration_status,
            .pidGains = {
                .p = motorConfig.pid_p,
                .i = motorConfig.pid_i,
                .d = motorConfig.pid_d,
                .outputRamp = motorConfig.pid_output_ramp,
                .limit = motorConfig.pid_limit
            }
        };
        
        // Apply the configuration to the motor service
        if (motor_service && motor_service->setMotorConfig(configStruct)) {
            ESP_LOGI(TAG, "Motor configuration applied successfully");
        } else {
            ESP_LOGE(TAG, "Failed to apply motor configuration");
        }
    });
    
    uart_service->setLightingConfigCallback([](const SimpleLightingConfig& config) {
        ESP_LOGI(TAG, "Received lighting config (simple protocol)");
        ESP_LOGI(TAG, "Lighting config: mode=%d, RGB=(%d,%d,%d), brightness=%d%%, speed=%d%%",
                 config.mode, config.red, config.green, config.blue, 
                 config.brightness, config.animation_speed);
        
        // TODO: Implement lighting control when CanvasLightRingService is available
        // For now, just log the configuration
        ESP_LOGI(TAG, "Lighting configuration received but not yet implemented");
    });
    
    uart_service->setTemperatureConfigCallback([](const SimpleTemperatureConfig& config) {
        ESP_LOGI(TAG, "Received temperature config (simple protocol)");
        
        // Use the config directly (it's already a SimpleTemperatureConfig&)
        const SimpleTemperatureConfig& tempConfig = config;
        
        ESP_LOGI(TAG, "Applying temperature config: warning=%.1f°C, critical=%.1f°C, auto_shutdown=%s",
                 tempConfig.warning_temp, tempConfig.critical_temp, 
                 tempConfig.auto_shutdown ? "enabled" : "disabled");
        
        // Create TemperatureConfig structure for the service
        TemperatureConfig configStruct = {
            .warningTemp = tempConfig.warning_temp,
            .criticalTemp = tempConfig.critical_temp,
            .autoShutdown = tempConfig.auto_shutdown
        };
        
        // Apply the configuration to the temperature service
        if (temp_service && temp_service->setTemperatureConfig(configStruct)) {
            ESP_LOGI(TAG, "Temperature configuration applied successfully");
        } else {
            ESP_LOGE(TAG, "Failed to apply temperature configuration");
        }
    });
    
    uart_service->setHapticEventCallback([](const void* event) {
        ESP_LOGI(TAG, "Received haptic event (simple protocol)");
        
        if (!event) {
            ESP_LOGE(TAG, "Haptic event is null");
            return;
        }
        
        // Cast to the simple haptic event structure
        const SimpleHapticEvent* hapticEvent = static_cast<const SimpleHapticEvent*>(event);
        
        ESP_LOGI(TAG, "Executing haptic event: type=%d, intensity=%.2f", 
                 hapticEvent->event_type, hapticEvent->intensity);
        
        // Queue haptic event for processing by motor service
        if (motor_service) {
            // Queue the haptic event with intensity and duration
            motor_service->queueHapticEvent(hapticEvent->intensity, 50); // 50ms duration
            
            ESP_LOGI(TAG, "Haptic event queued successfully");
        } else {
            ESP_LOGE(TAG, "Motor service not available for haptic event");
        }
    });
    
    uart_service->setLightEventCallback([](const void* event) {
        ESP_LOGI(TAG, "Received light event (simple protocol)");
        
        if (!event) {
            ESP_LOGE(TAG, "Light event is null");
            return;
        }
        
        // Cast to the simple light event structure
        const SimpleLightEvent* lightEvent = static_cast<const SimpleLightEvent*>(event);
        
        ESP_LOGI(TAG, "Executing light event: type=%d, intensity=%.2f", 
                 lightEvent->event_type, lightEvent->intensity);
        
        // Queue LED event for processing by LED event system
        int flashCount = (int)(lightEvent->intensity * 3) + 1; // 1-4 flashes based on intensity
        int flashDuration = 100; // 100ms per flash
        
        queueLEDEvent(flashCount, flashDuration);
        
        ESP_LOGI(TAG, "Light event queued successfully (%d flashes)", flashCount);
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
                .second_end_stop = -1.0f,
                .global_angle_revolutions_offset = 0
            };
            return fallbackConfig;
        }
    });
    
    // Set up callback to get current motor config
    uart_service->setGetCurrentMotorCallback([]() -> SimpleMotorConfig {
        if (motor_service) {
            MotorConfig currentMotorConfig = motor_service->getCurrentMotorConfig();
            SimpleMotorConfig simpleConfig = {
                .enabled = currentMotorConfig.enabled,
                .max_torque = currentMotorConfig.maxTorque,
                .velocity_limit = currentMotorConfig.velocityLimit,
                .calibration_status = currentMotorConfig.calibrationStatus,
                .pid_p = currentMotorConfig.pidGains.p,
                .pid_i = currentMotorConfig.pidGains.i,
                .pid_d = currentMotorConfig.pidGains.d,
                .pid_output_ramp = currentMotorConfig.pidGains.outputRamp,
                .pid_limit = currentMotorConfig.pidGains.limit
            };
            return simpleConfig;
        } else {
            // Fallback if motor service not available
            SimpleMotorConfig fallbackConfig = {
                .enabled = true,
                .max_torque = 5.0f,
                .velocity_limit = 10000.0f,
                .calibration_status = false,
                .pid_p = 4.0f,
                .pid_i = 0.0f,
                .pid_d = 0.04f,
                .pid_output_ramp = 10000.0f,
                .pid_limit = 10.0f
            };
            return fallbackConfig;
        }
    });
    
    // Set up callback to get current temperature config
    uart_service->setGetCurrentTemperatureCallback([]() -> SimpleTemperatureConfig {
        if (temp_service) {
            TemperatureConfig currentTempConfig = temp_service->getCurrentTemperatureConfig();
            SimpleTemperatureConfig simpleConfig = {
                .warning_temp = currentTempConfig.warningTemp,
                .critical_temp = currentTempConfig.criticalTemp,
                .auto_shutdown = currentTempConfig.autoShutdown
            };
            return simpleConfig;
        } else {
            // Fallback if temperature service not available
            SimpleTemperatureConfig fallbackConfig = {
                .warning_temp = 40.0f,
                .critical_temp = 50.0f,
                .auto_shutdown = true
            };
            return fallbackConfig;
        }
    });
    
    // Set up callback to get current lighting config
    uart_service->setGetCurrentLightingCallback([]() -> SimpleLightingConfig {
        // TODO: Implement when CanvasLightRingService is available
        // For now, return a default config
        SimpleLightingConfig fallbackConfig = {
            .mode = 1,
            .red = 255,
            .green = 0,
            .blue = 0,
            .brightness = 100,
            .animation_speed = 50
        };
        return fallbackConfig;
    });

    // Enable motor driver EN pin BEFORE starting motor service
    // The motor service performs a kick test during startup, so EN must be enabled first
    gpio_set_level((gpio_num_t)BOARD_PINS.en, 1);
    int en_level = gpio_get_level((gpio_num_t)BOARD_PINS.en);
    ESP_LOGI(TAG, "Motor driver EN pin set HIGH (IO%d) - read back: %s", 
             BOARD_PINS.en, en_level ? "HIGH" : "LOW");
    
    // Start motor service third (generates events that need dispatcher)
    ret = motor_service->startService();
    if (ret != ESP_OK) {
        ESP_LOGE(TAG, "Failed to start motor service: %s", esp_err_to_name(ret));
        // Disable EN pin on failure for safety
        gpio_set_level((gpio_num_t)BOARD_PINS.en, 0);
        ESP_LOGI(TAG, "Motor driver EN pin disabled due to motor service failure");
        return;
    }
    
    // Verify EN pin is still HIGH after motor service starts
    en_level = gpio_get_level((gpio_num_t)BOARD_PINS.en);
    ESP_LOGI(TAG, "Motor service started successfully - EN pin (IO%d) state: %s", 
             BOARD_PINS.en, en_level ? "HIGH" : "LOW");
    
    // Wire up angle change callback to send UART messages
    motor_service->setAngleChangeCallback([](float angle, float global_angle, int32_t item_index, 
                                              int32_t prev_item_index, int32_t rotation_direction, 
                                              float angle_past_item, bool is_out_of_bounds, bool snap_detents) {
        if (!uart_service || !motor_service) return;
        
        // Get current config ID
        std::string configId = motor_service->getCurrentConfigId();
        uint8_t configIdLen = static_cast<uint8_t>(configId.length() > 32 ? 32 : configId.length());
        
        // Build payload: [configIdLen][configId][angle][globalAngle][itemIndex][prevItemIndex][rotationDirection][anglePastItem][isOutOfBounds][snapDetents]
        uint8_t payload[1 + 32 + 4 + 4 + 4 + 4 + 4 + 4 + 1 + 1]; // Max 58 bytes
        size_t offset = 0;
        
        // Config ID length and data
        payload[offset++] = configIdLen;
        if (configIdLen > 0) {
            memcpy(payload + offset, configId.c_str(), configIdLen);
            offset += configIdLen;
        }
        
        // Angle (float, 4 bytes, little-endian)
        memcpy(payload + offset, &angle, 4);
        offset += 4;
        
        // Global angle (float, 4 bytes, little-endian)
        memcpy(payload + offset, &global_angle, 4);
        offset += 4;
        
        // Item index (int32, 4 bytes, little-endian)
        memcpy(payload + offset, &item_index, 4);
        offset += 4;
        
        // Previous item index (int32, 4 bytes, little-endian)
        memcpy(payload + offset, &prev_item_index, 4);
        offset += 4;
        
        // Rotation direction (int32, 4 bytes, little-endian)
        memcpy(payload + offset, &rotation_direction, 4);
        offset += 4;
        
        // Angle past item (float, 4 bytes, little-endian)
        memcpy(payload + offset, &angle_past_item, 4);
        offset += 4;
        
        // Is out of bounds (uint8, 1 byte)
        payload[offset++] = is_out_of_bounds ? 1 : 0;
        
        // Snap detents (uint8, 1 byte)
        payload[offset++] = snap_detents ? 1 : 0;
        
        // Send via UART with low priority (can be dropped if buffer is full)
        uart_service->sendSimpleEventWithPriority(MSG_TYPE_ANGLE_CHANGE_EVENT, payload, offset);
    });
    ESP_LOGI(TAG, "Angle change callback wired to send UART messages");
    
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
        .detentCount = 32,  // 32 detents, no end stops
        .snapDetents = std::nullopt,
        .strength = 2.0f,
        .firstEndStop = std::nullopt,
        .secondEndStop = std::nullopt,
        .globalAngleRevolutionsOffset = std::nullopt,
    };
    bool haptics_result = motor_service->setHaptics(haptics);
    if (!haptics_result) {
        ESP_LOGE(TAG, "Failed to set initial haptics configuration!");
    } else {
        ESP_LOGI(TAG, "Initial haptics configuration applied: 32 detents, no end stops");
    }
    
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
    
    // ===== STEP 10: Create LED event processing task =====
    xTaskCreatePinnedToCore(
        [](void* param) {
            ESP_LOGI(TAG, "LED event processing task started");
            while (1) {
                processLEDEvents();
                vTaskDelay(pdMS_TO_TICKS(10)); // 100Hz processing rate
            }
        },
        "led_events",
        2048,
        nullptr,
        4,  // Higher priority than status LED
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
        bool current_fault_state = gpio_get_level((gpio_num_t)BOARD_PINS.diag);
        
        if (current_fault_state != last_fault_state) {
            ESP_LOGW(TAG, "FAULT_PIN %s", current_fault_state ? "HIGH" : "LOW");
            last_fault_state = current_fault_state;
        }
        
        // Periodic status logging (no EN re-check to avoid false warnings)
        if (++poll_count % 200 == 0) { // Every 20 seconds
            ESP_LOGI(TAG, "Poll %lu: FAULT_PIN (IO%d) = %s", 
                     poll_count, BOARD_PINS.diag, current_fault_state ? "HIGH" : "LOW");
        }
    }
}
