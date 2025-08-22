#include "simplefoc_motor_service.h"
#include "esp_timer.h"
#include <functional>
#include <cmath>
#include <algorithm>

static const char* TAG = "SimpleFOCMotor";

// Smooth haptic detent calculation  
float calculateDetentTorque(float angle_deg, float detent_spacing = 15.0f, float strength = 0.8f) {
    // Calculate detent position (24 detents per rotation)
    float detent_angle = std::fmod(angle_deg, detent_spacing);
    if (detent_angle < 0) detent_angle += detent_spacing;
    
    // Create smooth detent feel
    float detent_center = detent_spacing / 2.0f;
    float distance_from_center = std::abs(detent_angle - detent_center);
    
    // Apply torque to pull towards detent center with smooth window
    float torque = 0.0f;
    if (distance_from_center < 6.0f) { // Larger window for smoother feel
        float normalized_distance = distance_from_center / 6.0f;
        // Use cubic falloff for smoother transitions
        float falloff = (1.0f - normalized_distance) * (1.0f - normalized_distance) * (1.0f - normalized_distance);
        torque = strength * falloff * (detent_angle > detent_center ? 1.0f : -1.0f);
    }
    
    return torque;
}

esp_err_t SimpleFOCMotorService::initialize() {
    if (initialized_) {
        ESP_LOGW(TAG, "Already initialized");
        return ESP_OK;
    }

    ESP_LOGI(TAG, "Initializing SimpleFOC motor service...");

    // Create sensor (MT6701) - using SPI2_HOST like the working example
    sensor_ = new MT6701(SPI2_HOST, 
                         (gpio_num_t)MT6701_CLK_GPIO, 
                         (gpio_num_t)MT6701_DATA_GPIO, 
                         (gpio_num_t)-1,  // No MOSI for MT6701
                         (gpio_num_t)MT6701_CS_GPIO);
    
    if (!sensor_) {
        ESP_LOGE(TAG, "Failed to create MT6701 sensor");
        return ESP_ERR_NO_MEM;
    }

    // Initialize sensor
    sensor_->init();

    // Create driver (6PWM for 6-pin control like Scott's working code)
    driver_ = new BLDCDriver6PWM(MOTOR_PHASE_A_HIGH_GPIO, MOTOR_PHASE_A_LOW_GPIO,
                                 MOTOR_PHASE_B_HIGH_GPIO, MOTOR_PHASE_B_LOW_GPIO,
                                 MOTOR_PHASE_C_HIGH_GPIO, MOTOR_PHASE_C_LOW_GPIO);
    
    if (!driver_) {
        ESP_LOGE(TAG, "Failed to create BLDCDriver6PWM");
        return ESP_ERR_NO_MEM;
    }

    // Create motor
    motor_ = new BLDCMotor(cfg_.pole_pairs);
    
    if (!motor_) {
        ESP_LOGE(TAG, "Failed to create BLDCMotor");
        return ESP_ERR_NO_MEM;
    }

    // Configure driver (like Scott's working code)
    driver_->voltage_power_supply = 5;  // Scott's exact value
    driver_->voltage_limit = 5;         // Scott's exact value
    
    // Initialize driver (6PWM doesn't need group_id)
    ESP_LOGI(TAG, "Initializing 6PWM driver...");
    int driver_result = driver_->init();
    if (driver_result != 1) {
        ESP_LOGE(TAG, "Driver initialization failed: %d", driver_result);
        return ESP_ERR_INVALID_STATE;
    }
    ESP_LOGI(TAG, "6PWM driver initialization successful");

    // Link driver to motor
    motor_->linkDriver(driver_);

    // Configure motor (like Scott's working code)
    motor_->controller = MotionControlType::torque;  // Scott's exact setting
    motor_->voltage_limit = 5;                       // Scott's exact value
    motor_->velocity_limit = 10000;                  // Scott's exact value

    // Configure PID (Scott's exact values)
    motor_->PID_velocity.P = 4;                      // Scott's exact value
    motor_->PID_velocity.I = 0;                      // Scott's exact value  
    motor_->PID_velocity.D = 0.04f;                  // Scott's exact value
    motor_->PID_velocity.output_ramp = 10000;        // Scott's exact value
    motor_->PID_velocity.limit = 10;                 // Scott's exact value

    // Link sensor to motor
    motor_->linkSensor(sensor_);

    // Initialize motor
    motor_->init();

    // Update sensor and add delay (like Scott's working code)
    sensor_->update();
    vTaskDelay(pdMS_TO_TICKS(10));

    // Set pole pairs before FOC init (like Scott's working code)
    motor_->pole_pairs = cfg_.pole_pairs;

    // Initialize FOC (like Scott's working code)
    ESP_LOGI(TAG, "Initializing FOC with pole_pairs=%d...", motor_->pole_pairs);
    int foc_result = motor_->initFOC(0.0f, Direction::CW);  // SimpleFOC returns int, not esp_err_t
    if (foc_result != 1) {  // SimpleFOC returns 1 for success, not ESP_OK (0)
        ESP_LOGE(TAG, "FOC initialization failed: %d", foc_result);
        return ESP_ERR_INVALID_STATE;
    }
    ESP_LOGI(TAG, "FOC initialization successful");

    // Configure for haptic feedback
    motor_->voltage_limit = cfg_.max_torque;
    motor_->current_limit = cfg_.max_torque;
    ESP_LOGI(TAG, "Motor limits set: voltage=%.2f, current=%.2f", motor_->voltage_limit, motor_->current_limit);

    // Test motor wiring with a kick
    ESP_LOGI(TAG, "Testing motor wiring with startup kick...");
    ESP_LOGI(TAG, "Before kick: target=%.3f, voltage_limit=%.2f", motor_->target, motor_->voltage_limit);
    
    motor_->move(2.0f);  // Apply 2V forward
    ESP_LOGI(TAG, "After move(2.0): target=%.3f", motor_->target);
    vTaskDelay(pdMS_TO_TICKS(100));
    motor_->loopFOC();
    ESP_LOGI(TAG, "Forward kick: target=%.3f", motor_->target);
    
    motor_->move(-2.0f); // Apply 2V reverse
    ESP_LOGI(TAG, "After move(-2.0): target=%.3f", motor_->target);
    vTaskDelay(pdMS_TO_TICKS(100));
    motor_->loopFOC();
    ESP_LOGI(TAG, "Reverse kick: target=%.3f", motor_->target);
    
    motor_->move(0.0f);  // Stop
    ESP_LOGI(TAG, "After move(0.0): target=%.3f", motor_->target);
    motor_->loopFOC();
    ESP_LOGI(TAG, "Motor kick test completed, target=%.3f", motor_->target);

    initialized_ = true;
    ESP_LOGI(TAG, "SimpleFOC motor service initialized successfully");
    
    return ESP_OK;
}

esp_err_t SimpleFOCMotorService::start(UBaseType_t task_prio, BaseType_t core) {
    if (!initialized_) {
        ESP_LOGE(TAG, "Not initialized");
        return ESP_ERR_INVALID_STATE;
    }

    if (running_) {
        ESP_LOGW(TAG, "Already running");
        return ESP_OK;
    }

    ESP_LOGI(TAG, "Starting SimpleFOC motor service...");
    
    // Set running flag BEFORE spawning the task
    running_ = true;
    spawn_task(task_prio, core);
    
    return ESP_OK;
}

void SimpleFOCMotorService::stop() {
    if (!running_) return;
    
    ESP_LOGI(TAG, "Stopping SimpleFOC motor service...");
    
    if (th_) {
        vTaskDelete(th_);
        th_ = nullptr;
    }
    
    running_ = false;
}

void SimpleFOCMotorService::setTorque(float torque) {
    current_torque_ = std::clamp(torque, -cfg_.max_torque, cfg_.max_torque);
}

float SimpleFOCMotorService::getVelocity() const {
    return motor_ ? motor_->shaft_velocity : 0.0f;
}

float SimpleFOCMotorService::getAngle() const {
    return motor_ ? motor_->shaft_angle : 0.0f;
}

void SimpleFOCMotorService::setConfig(const Config& c) {
    cfg_ = c;
    
    if (motor_) {
        motor_->PID_velocity.limit = cfg_.max_torque;
    }
}

void SimpleFOCMotorService::spawn_task(UBaseType_t prio, BaseType_t core) {
    BaseType_t ret = xTaskCreatePinnedToCore(
        task_trampoline,
        "simplefoc_motor",
        8192,  // Increased stack size for SimpleFOC
        this,
        prio,
        &th_,
        core
    );
    
    if (ret != pdPASS) {
        ESP_LOGE(TAG, "Failed to create task");
        th_ = nullptr;
    }
}

void SimpleFOCMotorService::task() {
    ESP_LOGI(TAG, "SimpleFOC motor task started with running=%d status", running_);
    
    TickType_t last_wake_time = xTaskGetTickCount();
    
    // Calculate frequency in ticks, ensuring at least 1 tick
    // For 4000Hz: 1000ms/4000 = 0.25ms per cycle
    const TickType_t frequency = std::max(static_cast<TickType_t>(1), pdMS_TO_TICKS(1000) / cfg_.loop_hz);
    
    ESP_LOGI(TAG, "Motor control loop running at %d Hz (frequency=%lu ticks)", 
             cfg_.loop_hz, (unsigned long)frequency);
    
    while (running_) {
        // Run FOC loop
        motor_->loopFOC();
        
        // Get MECHANICAL angle directly from sensor (not electrical angle!)
        float sensor_angle_rad = sensor_->getSensorAngle();  // ✅ This is the mechanical angle!
        
        // Convert to degrees and normalize to [0, 360)
        float current_angle = sensor_angle_rad * 180.0f / 3.14159265359f;
        while (current_angle < 0.0f) current_angle += 360.0f;
        while (current_angle >= 360.0f) current_angle -= 360.0f;
        
        // Basic sensor health check
        static uint32_t loop_count = 0;
        loop_count++;
        
        if (loop_count % 1000 == 1) {
            ESP_LOGD(TAG, "Sensor reading: %.1f° (%.3f rad)", current_angle, sensor_angle_rad);
        }
        
        float current_velocity = motor_->shaft_velocity;
        
        // Calculate haptic torque based on current angle (smoother parameters)
        float haptic_torque = calculateDetentTorque(current_angle, 15.0f, 0.8f);
        
        // Apply haptic torque directly (like Scott's working code)
        motor_->move(haptic_torque);
        
        // Debug: log the actual motor command
        static uint32_t motor_cmd_count = 0;
        if (++motor_cmd_count % 10 == 1) {
            ESP_LOGI(TAG, "MOTOR_CMD: haptic_torque=%.3f, target=%.3f", 
                     haptic_torque, motor_->target);
        }
        
                // Debug: log when we have significant torque
        static uint32_t haptic_log_count = 0;
        if (std::abs(haptic_torque) > 0.1f && ++haptic_log_count % 20 == 1) {
            ESP_LOGI(TAG, "HAPTIC: angle=%.1f°, torque=%.3f",
                     current_angle, haptic_torque);
        }
        
        // Additional debug: log motor state occasionally
        static uint32_t motor_debug_count = 0;
        if (++motor_debug_count % 500 == 0) {
            ESP_LOGI(TAG, "MOTOR_DEBUG: voltage_limit=%.2f, current_limit=%.2f, shaft_angle=%.2f, control_mode=%d, target=%.3f", 
                     motor_->voltage_limit, motor_->current_limit, motor_->shaft_angle, 
                     motor_->controller, motor_->target);
        }
        
        // Task health monitoring
        static uint32_t iteration = 0;
        if (++iteration % 1000 == 0) {
            ESP_LOGI(TAG, "Motor task running - angle: %.2f°, velocity: %.2f, torque: %.2f", 
                     current_angle, current_velocity, haptic_torque);
        }
        
        // Wait for next cycle
        vTaskDelayUntil(&last_wake_time, frequency);
    }
    
    ESP_LOGI(TAG, "SimpleFOC motor task stopped");
}
