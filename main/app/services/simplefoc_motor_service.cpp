#include "simplefoc_motor_service.h"
#include "esp_timer.h"
#include <functional>
#include <cmath>
#include <algorithm>

#ifndef M_PI
#define M_PI 3.14159265358979323846f
#endif

// 🎯 HARDCODED CALIBRATION VALUES - Working values from auto-calibration
// Set this to true to use hardcoded values instead of auto-calibration
static const bool USE_HARDCODED_CALIBRATION = true; // set true if you want to force these
static const float HARDCODED_ZERO_ELECTRICAL_OFFSET = 5.100103f;
static const bool  HARDCODED_DIRECTION_CW = false;   // false == CCW
static const uint32_t HARDCODED_POLE_PAIRS = 7;

static const char* TAG = "SimpleFOCMotor";

// Smooth haptic detent calculation  
float calculateDetentTorque(float angle_deg, float detent_spacing, float strength, float window_size = 6.0f) {
    // Calculate detent position (dynamic detents per rotation)
    float detent_angle = std::fmod(angle_deg, detent_spacing);
    if (detent_angle < 0) detent_angle += detent_spacing;
    
    // Create smooth detent feel
    float detent_center = detent_spacing / 2.0f;
    float distance_from_center = std::abs(detent_angle - detent_center);
    
    // Apply torque to pull towards detent center with smooth window
    float torque = 0.0f;
    if (distance_from_center < window_size) { // Dynamic window size
        float normalized_distance = distance_from_center / window_size;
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

    // Configure PID (tuned for stability - no jitter)
    motor_->PID_velocity.P = 2.0f;                   // Reduced P for less oscillation
    motor_->PID_velocity.I = 0.1f;                   // Small I for position settling
    motor_->PID_velocity.D = 0.2f;                   // Increased D for better damping
    motor_->PID_velocity.output_ramp = 5000;         // Reduced ramp for smoother response
    motor_->PID_velocity.limit = 8;                  // Slightly reduced limit

    // Link sensor to motor
    motor_->linkSensor(sensor_);

    // Initialize motor
    motor_->init();

    // Update sensor and add delay (like Scott's working code)
    sensor_->update();
    vTaskDelay(pdMS_TO_TICKS(10));

    // Set pole pairs before FOC init (like Scott's working code)
    motor_->pole_pairs = cfg_.pole_pairs;

         // Calibration logic: hardcoded values or auto-calibration
     int foc_result = 0;
     
     if (USE_HARDCODED_CALIBRATION) {
         // Use hardcoded calibration values
         ESP_LOGI(TAG, "Using hardcoded calibration values...");
         motor_->pole_pairs = HARDCODED_POLE_PAIRS;
         foc_result = motor_->initFOC(HARDCODED_ZERO_ELECTRICAL_OFFSET, 
                                    HARDCODED_DIRECTION_CW ? Direction::CW : Direction::CCW);
         if (foc_result == 1) {
             ESP_LOGI(TAG, "FOC OK (hardcoded): zero_elec=%.3f dir=%s",
                      motor_->zero_electric_angle,
                      (motor_->sensor_direction == Direction::CW ? "CW" : "CCW"));
         } else {
             ESP_LOGW(TAG, "Hardcoded calibration failed, falling back to auto-calibration");
         }
     }
     
     // If hardcoded failed or not enabled, try auto-calibration
     if (foc_result != 1) {
         ESP_LOGI(TAG, "Initializing FOC with SimpleFOC auto-calibration...");
         ESP_LOGI(TAG, "Motor may move slightly during calibration - this is normal");
         
         // Let SimpleFOC automatically determine electrical offset and direction
         foc_result = motor_->initFOC();  // No parameters = auto-calibration
         
         if (foc_result != 1) {
             ESP_LOGE(TAG, "FOC auto-calibration failed: %d", foc_result);
             ESP_LOGE(TAG, "Trying manual calibration with common values...");
             
             // Fallback: try common working values
             float electrical_offset = 0.0f;      // Start with 0 offset
             Direction motor_direction = Direction::CW;
             foc_result = motor_->initFOC(electrical_offset, motor_direction);
             
             if (foc_result != 1) {
                 ESP_LOGE(TAG, "Manual FOC initialization also failed: %d", foc_result);
                 return ESP_ERR_INVALID_STATE;
             }
         }
     }
    
    // Log the successful values
    ESP_LOGI(TAG, "FOC initialization successful!");
    ESP_LOGI(TAG, "Using electrical offset: %.3f rad", motor_->zero_electric_angle);
    ESP_LOGI(TAG, "Using direction: %s", motor_->sensor_direction == Direction::CW ? "CW" : "CCW");
    ESP_LOGI(TAG, "Note: These values can be fine-tuned later for optimal performance");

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
        
                    // Calculate haptic feedback using Scott's position-based approach
        float torque_output = 0.0f;
        
        if (haptic_cfg_.enabled) {
            // SIMPLE TEST: Direct torque without PID for testing
            float detent_spacing_deg = 360.0f / haptic_cfg_.detent_count;  // degrees per detent
            
            // Find nearest detent position
            float nearest_detent = round(current_angle / detent_spacing_deg) * detent_spacing_deg;
            
            // Calculate angle error in degrees
            float angle_error_deg = current_angle - nearest_detent;
            
            // Dynamic torque calculation - scales with detent density
            if (std::abs(angle_error_deg) > 0.5f) {  // Only apply torque if away from center
                // Scale torque multiplier based on detent count (more detents = stronger torque needed)
                float torque_multiplier;
                if (haptic_cfg_.detent_count >= 120) {
                    torque_multiplier = 0.20f;  // Ultra-fine: very strong torque
                } else if (haptic_cfg_.detent_count >= 60) {
                    torque_multiplier = 0.15f;  // Fine: strong torque
                } else if (haptic_cfg_.detent_count >= 36) {
                    torque_multiplier = 0.12f;  // Medium: moderate torque
                } else {
                    torque_multiplier = 0.05f;  // Coarse: gentle torque (current working value)
                }
                
                torque_output = -angle_error_deg * torque_multiplier;
                
                // Dynamic torque limits based on detent density
                float max_torque;
                if (haptic_cfg_.detent_count >= 120) {
                    max_torque = 0.8f;  // Ultra-fine: high limit
                } else if (haptic_cfg_.detent_count >= 60) {
                    max_torque = 0.6f;  // Fine: medium-high limit
                } else if (haptic_cfg_.detent_count >= 36) {
                    max_torque = 0.5f;  // Medium: medium limit
                } else {
                    max_torque = 0.3f;  // Coarse: low limit (current working value)
                }
                
                // Clamp torque to dynamic limits
                if (torque_output > max_torque) torque_output = max_torque;
                if (torque_output < -max_torque) torque_output = -max_torque;
            } else {
                torque_output = 0.0f;  // At detent center, no torque needed
            }
            
            // Debug: log the simple calculation
            static uint32_t debug_count = 0;
            if (++debug_count % 100 == 1) {
                ESP_LOGI(TAG, "SIMPLE_TEST: angle=%.1f°, nearest_detent=%.1f°, error=%.2f°, torque=%.3f", 
                         current_angle, nearest_detent, angle_error_deg, torque_output);
            }
        }
        
        // Apply calculated torque (Scott's method)
        motor_->move(torque_output);
        
        // Debug: log the actual motor command
        static uint32_t motor_cmd_count = 0;
        if (++motor_cmd_count % 10 == 1) {
            ESP_LOGI(TAG, "MOTOR_CMD: torque_output=%.3f, target=%.3f", 
                     torque_output, motor_->target);
        }
        
                // Debug: log when we have significant torque
        static uint32_t haptic_log_count = 0;
        if (std::abs(torque_output) > 0.1f && ++haptic_log_count % 20 == 1) {
            ESP_LOGI(TAG, "HAPTIC: angle=%.1f°, torque=%.3f",
                     current_angle, torque_output);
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
                     current_angle, current_velocity, torque_output);
        }
        
        // Wait for next cycle
        vTaskDelayUntil(&last_wake_time, frequency);
    }
    
    ESP_LOGI(TAG, "SimpleFOC motor task stopped");
}

// ---- Real-time haptic configuration methods ----

void SimpleFOCMotorService::setHapticConfig(const HapticConfig& haptic_cfg) {
    haptic_cfg_ = haptic_cfg;
    ESP_LOGI(TAG, "Haptic config updated: %d detents, strength=%.2f, window=%.1f°, enabled=%s", 
             haptic_cfg_.detent_count, haptic_cfg_.strength, haptic_cfg_.window_size, 
             haptic_cfg_.enabled ? "true" : "false");
}

void SimpleFOCMotorService::setDetentCount(int detent_count) {
    if (detent_count > 0 && detent_count <= 360) {
        haptic_cfg_.detent_count = detent_count;
        
        // Auto-scale window size for optimal stability
        float detent_spacing = 360.0f / detent_count;
        float optimal_window = detent_spacing * 0.6f;  // 60% of spacing for stability
        haptic_cfg_.window_size = std::max(optimal_window, 1.0f);  // Minimum 1°
        
        // Auto-scale haptic strength for fine detents
        if (detent_count >= 120) {
            // Ultra-fine detents (≤3° spacing) - stronger but stable
            haptic_cfg_.strength = 0.8f;  // Increased from 0.3f
        } else if (detent_count >= 60) {
            // Fine detents (≤6° spacing) - moderate strength  
            haptic_cfg_.strength = 0.6f;  // Slightly increased
        } else {
            // Coarse detents (>6° spacing) - normal strength
            haptic_cfg_.strength = 0.8f;
        }
        
        // Auto-tune PID using Scott's approach (strength * 4) - INCREASED FOR HAPTICS
        if (motor_) {
            // Scott's formula: P = detent_strength_unit * 4 - INCREASED FOR FEELING
            float detent_strength_unit = haptic_cfg_.strength;
            motor_->PID_velocity.P = detent_strength_unit * 3.0f;  // INCREASED from 1.0f to 3.0f
            motor_->PID_velocity.I = 0.0f;                         // Scott uses 0
            motor_->PID_velocity.limit = 8.0f;                     // INCREASED from 5.0f to 8.0f
            
            // Scott's D factor calculation (simplified version) - INCREASED
            if (detent_count >= 120) {
                // Very fine detents - minimal D to avoid noise
                motor_->PID_velocity.D = detent_strength_unit * 0.02f;  // INCREASED from 0.01f
            } else if (detent_count >= 60) {
                // Fine detents - moderate D
                motor_->PID_velocity.D = detent_strength_unit * 0.04f;  // INCREASED from 0.02f
            } else {
                // Coarse detents - higher D
                motor_->PID_velocity.D = detent_strength_unit * 0.06f;  // INCREASED from 0.04f
            }
            
            ESP_LOGI(TAG, "PID tuned (INCREASED for haptics): P=%.1f, I=%.1f, D=%.3f, limit=%.0f", 
                     motor_->PID_velocity.P, motor_->PID_velocity.I, motor_->PID_velocity.D, motor_->PID_velocity.limit);
        }
        
        ESP_LOGI(TAG, "Detent count changed to %d (spacing: %.1f°, window: %.1f°, strength: %.2f)", 
                 detent_count, detent_spacing, haptic_cfg_.window_size, haptic_cfg_.strength);
    } else {
        ESP_LOGW(TAG, "Invalid detent count: %d (must be 1-360)", detent_count);
    }
}

void SimpleFOCMotorService::setHapticStrength(float strength) {
    if (strength >= 0.0f && strength <= 2.0f) {
        haptic_cfg_.strength = strength;
        ESP_LOGI(TAG, "Haptic strength changed to %.2f", strength);
    } else {
        ESP_LOGW(TAG, "Invalid haptic strength: %.2f (must be 0.0-2.0)", strength);
    }
}

void SimpleFOCMotorService::setHapticWindow(float window_size) {
    if (window_size > 0.0f && window_size <= 30.0f) {
        haptic_cfg_.window_size = window_size;
        ESP_LOGI(TAG, "Haptic window size changed to %.1f°", window_size);
    } else {
        ESP_LOGW(TAG, "Invalid window size: %.1f (must be 0.1-30.0)", window_size);
    }
}

void SimpleFOCMotorService::enableHaptics(bool enabled) {
    haptic_cfg_.enabled = enabled;
    ESP_LOGI(TAG, "Haptics %s", enabled ? "enabled" : "disabled");
}

SimpleFOCMotorService::HapticConfig SimpleFOCMotorService::getHapticConfig() const {
    return haptic_cfg_;
}
