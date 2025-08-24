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
static const bool USE_HARDCODED_CALIBRATION = false; // set true if you want to force these
static const float HARDCODED_ZERO_ELECTRICAL_OFFSET = 5.100103f;
static const bool  HARDCODED_DIRECTION_CW = false;   // false == CCW
static const uint32_t HARDCODED_POLE_PAIRS = 7;

static const char* TAG = "SimpleFOCMotor";

enum HapticDirection {
    CLOCKWISE,
    COUNTER_CLOCKWISE,
    STATIONARY,
};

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
    // motor_->PID_velocity.P = 2.0f;                   // Reduced P for less oscillation
    // motor_->PID_velocity.I = 0.1f;                   // Small I for position settling
    // motor_->PID_velocity.D = 0.2f;                   // Increased D for better damping
    // motor_->PID_velocity.output_ramp = 5000;         // Reduced ramp for smoother response
    // motor_->PID_velocity.limit = 8;                  // Slightly reduced limit

    motor_->PID_velocity.P = 4.0f;
    motor_->PID_velocity.I = 0.0f;
    motor_->PID_velocity.D = 0.04f;
    motor_->PID_velocity.output_ramp = 10000;
    motor_->PID_velocity.limit = 10;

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
    motor_->current_limit = cfg_.max_torque; // Scott does not seem to use this?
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

// This does not seem to be used anywhere?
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
    
    TickType_t lastWakeTime = xTaskGetTickCount();
    
    // Calculate frequency in ticks, ensuring at least 1 tick
    // For 4000Hz: 1000ms/4000 = 0.25ms per cycle
    const TickType_t frequency = std::max(static_cast<TickType_t>(1), pdMS_TO_TICKS(1000) / cfg_.loop_hz);
    
    ESP_LOGI(TAG, "Motor control loop running at %d Hz (frequency=%lu ticks)", 
             cfg_.loop_hz, (unsigned long)frequency);
    
    while (running_) {
        // Run FOC loop
        motor_->loopFOC();

        /*
        Ideas to explore
        - Proportional torque based on the center point of the detent
        - Velocity based event filtering, skip some detents if the velocity is too high
        - Velocity based torque scaling, scale the torque based on the velocity
        - Torque shaping CRISP, SMOOTH, HEAVY, LIGHT
        */

        // 🎯 SMART HAPTIC CALCULATIONS - All in one place!
        auto calculateHapticTorque = [](HapticDirection direction, float torqueStrength, 
            float velocityDegreesPerSecond, float velocityCeiling) -> float {
            // Calculate base torque
            float torque = (direction == CLOCKWISE) ? -torqueStrength : torqueStrength;

            // Apply velocity scaling
            float velocityScale = 1.0f - (velocityDegreesPerSecond / velocityCeiling);
            torque *= velocityScale;

            return torque;
        };
        
        // 🎯 SMART HAPTIC DURATION CALCULATION
        // Calculate optimal haptic duration based on velocity and detent spacing
        // This prevents haptic pulses from overlapping at high detent densities
        auto calculateOptimalHapticDuration = [](float velocityDegreesPerSecond, float detentSpacingDeg) -> int {
            // Calculate how long it takes to travel through the dead space
            float deadSpaceDeg = detentSpacingDeg * 0.5f;  // 50% dead space for clear separation
            
            // Calculate time to travel through dead space (avoid division by zero)
            float timeToTravelDeadSpace;
            if (velocityDegreesPerSecond > 1.0f) {
                timeToTravelDeadSpace = deadSpaceDeg / velocityDegreesPerSecond;
            } else {
                timeToTravelDeadSpace = 0.1f;  // Default 100ms for very slow movement
            }
            
            // Convert to loop cycles (at 1kHz = 1ms per cycle)
            int optimalCycles = (int)(timeToTravelDeadSpace * 1000.0f);
            
            // Ensure minimum and maximum bounds for good haptic feel
            int minCycles = 5;   // Minimum 5ms haptic pulse (feels responsive)
            int maxCycles = 50;  // Maximum 50ms haptic pulse (feels controlled)
            
            return std::max(minCycles, std::min(maxCycles, optimalCycles));
        };
        
        // Get MECHANICAL angle directly from sensor (not electrical angle!)
        float sensorAngleRad = sensor_->getSensorAngle();  // ✅ This is the mechanical angle!
        
        // Convert to degrees and normalize to [0, 360)
        float currentAngle = sensorAngleRad * 180.0f / M_PI;
        while (currentAngle < 0.0f) currentAngle += 360.0f;
        while (currentAngle >= 360.0f) currentAngle -= 360.0f;

        float vel = motor_->shaft_velocity;
        float velocityDegreesPerSecond = abs(vel * 180.0f / M_PI);

        static float actualAngle = 0.0f;
        static float torqueOutput = 0.0f;
        static int torqueOutputCount = 0;
        static int torqueOutputDuration = 0;
        static float maxVelocity = 1450.0f;
        static float velocityCeiling = 1500.0f;
        static float torqueStrength = 1.0f;
        static float angleTriggerThreshold = 0.5f;

        // 🚫 DIRECTION CHANGE PROTECTION - Prevents kickback when changing rotation direction
        static int directionChangeProtectionCycles = 0;
        static const int DIRECTION_CHANGE_PROTECTION_TIME = 100;  // 100 cycles = 100ms at 1kHz
        static HapticDirection lastDirection = STATIONARY;
        static HapticDirection direction = STATIONARY;
        // Compensate for angle jitter
        if (velocityDegreesPerSecond > 10.0f || abs(currentAngle - actualAngle) > 0.3f) {
            // ESP_LOGI(TAG, "Angle changed: %.1f° -> %.1f°", actualAngle, current_angle);
            actualAngle = currentAngle;
            
            // 🚫 DIRECTION CHANGE DETECTION AND PROTECTION
            HapticDirection newDirection = STATIONARY;
            if (vel > 0.0f) {
                newDirection = CLOCKWISE;
            } else if (vel < 0.0f) {
                newDirection = COUNTER_CLOCKWISE;
            }
            
            // Check if direction changed and activate protection
            if (newDirection != lastDirection && lastDirection != STATIONARY) {
                directionChangeProtectionCycles = DIRECTION_CHANGE_PROTECTION_TIME;
                ESP_LOGI(TAG, "🔄 Direction changed from %d to %d, protection active for %d cycles", 
                         lastDirection, newDirection, DIRECTION_CHANGE_PROTECTION_TIME);
            }
            
            direction = newDirection;
            lastDirection = newDirection;
            
            if (velocityDegreesPerSecond > maxVelocity) {
                velocityDegreesPerSecond = maxVelocity;
            }
        }

        if (hapticCfg_.enabled) {
            static int lastHapticPoint = 0;
            static HapticDirection lastTriggeredDirection = STATIONARY;
            
            int currentHapticPoint = (int)round(currentAngle / detentSpacingDeg_);
            float currentHapticAngle = currentHapticPoint * detentSpacingDeg_;
            
            if (abs(currentHapticAngle - actualAngle) < angleTriggerThreshold && 
                (lastHapticPoint != currentHapticPoint) &&
                directionChangeProtectionCycles <= 0) {  // 🚫 Only allow haptics when protection is off
                lastHapticPoint = currentHapticPoint;
                lastTriggeredDirection = direction;
                
                // Calculate torque with velocity scaling
                torqueOutput = calculateHapticTorque(direction, torqueStrength, velocityDegreesPerSecond, velocityCeiling);
                
                // 🎯 SMART DURATION CALCULATION - prevents haptic overlap!
                // Using stored detentSpacingDeg_ instead of recalculating every loop
                torqueOutputDuration = calculateOptimalHapticDuration(velocityDegreesPerSecond, detentSpacingDeg_);
                
                ESP_LOGI(TAG, "🎯 Haptic %d: dir=%d, vel=%.1f°/s, spacing=%.1f°, duration=%d cycles (%.1fms)", 
                         currentHapticPoint, direction, velocityDegreesPerSecond, detentSpacingDeg_, 
                         torqueOutputDuration, (float)torqueOutputDuration);
            }

        }

        // 🎯 SMART HAPTIC TIMING IMPLEMENTED!
        // The torque duration is now automatically calculated based on:
        // - Velocity (faster rotation = shorter pulses)
        // - Detent spacing (more detents = shorter pulses)
        // - 50% dead space requirement (prevents overlap)
        // 
        // Future enhancements could include:
        // - Torque shaping (CRISP, SMOOTH, HEAVY, LIGHT)
        // - Torque curves (gradual ramping instead of instant on/off)
        // - Detent type-specific timing profiles
        
        // 🚫 DIRECTION CHANGE PROTECTION MANAGEMENT
        if (directionChangeProtectionCycles > 0) {
            directionChangeProtectionCycles--;
            if (directionChangeProtectionCycles == 0) {
                ESP_LOGI(TAG, "✅ Direction change protection ended, haptics re-enabled");
            }
        }
        
        if (torqueOutput != 0) {
            torqueOutputCount++;
            // TODO: once I get this working maybe scale the amount of time the torque is applied according to velocity
            if (torqueOutputCount > torqueOutputDuration) {
                torqueOutputCount = 0;
                torqueOutputDuration = 0;
                torqueOutput = 0.0f;
            }
        }

        motor_->move(torqueOutput);
        // Wait for next cycle
        vTaskDelayUntil(&lastWakeTime, frequency);
    }
    
    ESP_LOGI(TAG, "SimpleFOC motor task stopped");
}

// ---- Real-time haptic configuration methods ----

void SimpleFOCMotorService::setHapticConfig(const HapticConfig& haptic_cfg) {
    hapticCfg_ = haptic_cfg;
    ESP_LOGI(TAG, "Haptic config updated: %d detents, strength=%.2f, window=%.1f°, enabled=%s", 
             hapticCfg_.detent_count, hapticCfg_.strength, hapticCfg_.window_size, 
             hapticCfg_.enabled ? "true" : "false");
}

void SimpleFOCMotorService::setDetentCount(int detent_count) {
    if (detent_count > 0 && detent_count <= 360) {
        hapticCfg_.detent_count = detent_count;
        detentSpacingDeg_ = 360.0f / detent_count;
        ESP_LOGI(TAG, "Detent count changed to %d", detent_count);
    } else {
        ESP_LOGW(TAG, "Invalid detent count: %d (must be 1-360)", detent_count);
    }
}

void SimpleFOCMotorService::setHapticStrength(float strength) {
    if (strength >= 0.0f && strength <= 2.0f) {
        hapticCfg_.strength = strength;
        ESP_LOGI(TAG, "Haptic strength changed to %.2f", strength);
    } else {
        ESP_LOGW(TAG, "Invalid haptic strength: %.2f (must be 0.0-2.0)", strength);
    }
}

void SimpleFOCMotorService::setHapticWindow(float window_size) {
    if (window_size > 0.0f && window_size <= 30.0f) {
        hapticCfg_.window_size = window_size;
        ESP_LOGI(TAG, "Haptic window size changed to %.1f°", window_size);
    } else {
        ESP_LOGW(TAG, "Invalid window size: %.1f (must be 0.1-30.0)", window_size);
    }
}

void SimpleFOCMotorService::enableHaptics(bool enabled) {
    hapticCfg_.enabled = enabled;
    ESP_LOGI(TAG, "Haptics %s", enabled ? "enabled" : "disabled");
}

SimpleFOCMotorService::HapticConfig SimpleFOCMotorService::getHapticConfig() const {
    return hapticCfg_;
}
