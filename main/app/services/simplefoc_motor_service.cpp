#include "simplefoc_motor_service.h"
#include "event_dispatcher_service.h"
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

    // Create haptic event queue
    haptic_event_queue_ = xQueueCreate(10, sizeof(HapticEvent)); // 10 events max
    if (!haptic_event_queue_) {
        ESP_LOGE(TAG, "Failed to create haptic event queue");
        return ESP_ERR_NO_MEM;
    }

    initialized_ = true;
    ESP_LOGI(TAG, "SimpleFOC motor service initialized successfully");
    
    return ESP_OK;
}

esp_err_t SimpleFOCMotorService::startService() {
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
        
        // Send calibration started event
        EventDispatcherService::sendMotorCalibrationEvent(0, 10); // State 0 = started, 10% progress
        
        // Let SimpleFOC automatically determine electrical offset and direction
        EventDispatcherService::sendMotorCalibrationEvent(1, 50); // State 1 = in progress, 50% progress
        foc_result = motor_->initFOC();  // No parameters = auto-calibration
        
        if (foc_result != 1) {
            ESP_LOGE(TAG, "FOC auto-calibration failed: %d", foc_result);
            ESP_LOGE(TAG, "Trying manual calibration with common values...");
            
            EventDispatcherService::sendMotorCalibrationEvent(2, 75); // State 2 = fallback, 75% progress
            
            // Fallback: try common working values
            float electrical_offset = 0.0f;      // Start with 0 offset
            Direction motor_direction = Direction::CW;
            foc_result = motor_->initFOC(electrical_offset, motor_direction);
            
            if (foc_result != 1) {
                ESP_LOGE(TAG, "Manual FOC initialization also failed: %d", foc_result);
                EventDispatcherService::sendMotorCalibrationEvent(3, 100, "FOC initialization failed"); // State 3 = failed
                return ESP_ERR_INVALID_STATE;
            }
        }
        
        // Send calibration completed event
        EventDispatcherService::sendMotorCalibrationEvent(4, 100); // State 4 = completed, 100% progress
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
    
    // Send sensor test started event
    EventDispatcherService::sendSensorTestEvent(0, false); // State 0 = started
    
    float startAngle = this->getSensorAngle(sensor_);
    
    motor_->move(2.0f);  // Apply 2V forward
    ESP_LOGI(TAG, "After move(2.0): target=%.3f", motor_->target);
    vTaskDelay(pdMS_TO_TICKS(100));
    motor_->loopFOC();
    ESP_LOGI(TAG, "Forward kick: target=%.3f", motor_->target);

    float midAngle = this->getSensorAngle(sensor_);
    
    motor_->move(-2.0f); // Apply 2V reverse
    ESP_LOGI(TAG, "After move(-2.0): target=%.3f", motor_->target);
    vTaskDelay(pdMS_TO_TICKS(100));
    motor_->loopFOC();
    ESP_LOGI(TAG, "Reverse kick: target=%.3f", motor_->target);

    float endAngle = this->getSensorAngle(sensor_);

    if (startAngle == midAngle || midAngle == endAngle) {
        ESP_LOGE(TAG, "Sensor angle test failed: startAngle=%.3f, midAngle=%.3f, endAngle=%.3f", startAngle, midAngle, endAngle);
        EventDispatcherService::sendSensorTestEvent(2, false, "Sensor angle test failed"); // State 2 = failed
        return ESP_ERR_INVALID_STATE;
    } else {
        ESP_LOGI(TAG, "Sensor angle test passed: startAngle=%.3f, midAngle=%.3f, endAngle=%.3f", startAngle, midAngle, endAngle);
        EventDispatcherService::sendSensorTestEvent(1, true); // State 1 = passed, sensor working
    }
    
    motor_->move(0.0f);  // Stop
    ESP_LOGI(TAG, "After move(0.0): target=%.3f", motor_->target);
    motor_->loopFOC();
    ESP_LOGI(TAG, "Motor kick test completed, target=%.3f", motor_->target);
    return start(10, 0);  // High priority 10, core 0 for time-critical motor control
}

esp_err_t SimpleFOCMotorService::stopService() {
    stop();
    return ESP_OK;
}

bool SimpleFOCMotorService::isReady() const {
    return initialized_ && running_;
}

const char* SimpleFOCMotorService::getServiceName() const {
    return "SimpleFOCMotor";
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

float SimpleFOCMotorService::getSensorAngle(MT6701* sensor) {
    float sensorAngleRad = sensor->getSensorAngle();
    return this->radToDeg(-sensorAngleRad);
}

LoopValues SimpleFOCMotorService::getLoopValues(BLDCMotor* motor, MT6701* sensor) {
        
    // Convert to degrees and apply offset immediately
    float currentAngle = this->getSensorAngle(sensor) + offsetAngle_;
    
    // Normalize to [0, 360) - only once!
    while (currentAngle < 0.0f) currentAngle += 360.0f;
    while (currentAngle >= 360.0f) currentAngle -= 360.0f;

    float vel = motor->shaft_velocity;
    float velocityDegreesPerSecond = abs(this->radToDeg(vel));

    static float actualAngle = 0.0f;
    static HapticDirection actualDirection = STATIONARY;

    // Compensate for angle jitter (now using the offset-adjusted angle)
    if (velocityDegreesPerSecond > 10.0f || abs(currentAngle - actualAngle) > 0.3f) {
        // ESP_LOGI(TAG, "Angle changed: %.1f° -> %.1f°", actualAngle, current_angle);
        actualAngle = currentAngle;
        if (vel > 0.0f) {
            actualDirection = CLOCKWISE;
        } else if (vel < 0.0f) {
            actualDirection = COUNTER_CLOCKWISE;
        } else {
            actualDirection = STATIONARY;
        }
    }

    // Calculate global angle (multi-rotation tracking)
    if (!globalAngleInitialized_) {
        // First time: initialize global angle
        globalAngle_ = actualAngle;
        lastWrappedAngle_ = actualAngle;
        globalAngleInitialized_ = true;
    } else {
        // Detect rotation across 0°/360° boundary
        float angleDelta = actualAngle - lastWrappedAngle_;
        
        // Handle wraparound cases
        if (angleDelta > 180.0f) {
            // Crossed 0° going counter-clockwise (e.g., 350° → 10°)
            angleDelta -= 360.0f;
        } else if (angleDelta < -180.0f) {
            // Crossed 0° going clockwise (e.g., 10° → 350°)
            angleDelta += 360.0f;
        }
        
        // Update global angle
        globalAngle_ += angleDelta;
        lastWrappedAngle_ = actualAngle;
    }

    LoopValues result;
    result.angle = actualAngle;  // Already offset-adjusted and normalized
    result.globalAngle = globalAngle_;  // Global angle (can exceed 360°)
    result.direction = actualDirection;
    result.velocity = velocityDegreesPerSecond;
    
    // Debug logging (comment out in production)
    // ESP_LOGI(TAG, "Wrapped: %.1f°, Global: %.1f°, Delta: %.1f°", 
    //          actualAngle, globalAngle_, actualAngle - lastWrappedAngle_);
    
    return result;
}

float SimpleFOCMotorService::getEndStopTorqueValue(LoopValues values) {
    float currentAngle = values.angle;
    float globalAngle = values.globalAngle;
    float velocity = values.velocity;
    float direction = values.direction;

    float maxTorque = 9.0f;
    float maxTorqueAngle = 45.0f;
    float torque = 0.0f;

    // Use the same angle logic as isOutOfBounds for consistency
    float checkAngle = globalAngle;
    
    if (checkAngle < firstEndStopAngle_) {
        float angleToFirstEndStop = firstEndStopAngle_ - checkAngle;
        if (angleToFirstEndStop <= maxTorqueAngle) {
            // Gradually increase torque up to maxTorqueAngle
            torque = -maxTorque * (angleToFirstEndStop / maxTorqueAngle);
        } else {
            // Continue applying maximum torque beyond maxTorqueAngle
            torque = -maxTorque;
        }
        // ESP_LOGI(TAG, "Below first end stop: angle=%.1f°, endStop=%.1f°, torque=%.2f", 
        //          checkAngle, firstEndStopAngle_, torque);
    } else if (checkAngle > secondEndStopAngle_) {
        float angleToSecondEndStop = checkAngle - secondEndStopAngle_;
        if (angleToSecondEndStop <= maxTorqueAngle) {
            // Gradually increase torque up to maxTorqueAngle
            torque = maxTorque * (angleToSecondEndStop / maxTorqueAngle);  // Negative torque opposes movement
        } else {
            // Continue applying maximum torque beyond maxTorqueAngle
            torque = maxTorque;
        }
        // ESP_LOGI(TAG, "Above second end stop: angle=%.1f°, endStop=%.1f°, torque=%.2f", 
        //          checkAngle, secondEndStopAngle_, torque);
    }
    
    return torque;
}

int SimpleFOCMotorService::getClosestHapticItem(LoopValues values) {
    if (!detentCount_) {
        return 0;
    }
    float detentSpacing = detentSpacingDeg_;
    float currentAngle = values.angle;
    float velocity = values.velocity;
    
    // Find the closest detent using the pre-calculated start offset
    // detentStartOffsetAngle_ is always set (0.0f when no end stops)
    float relativeAngle = currentAngle - detentStartOffsetAngle_;
    int closestDetent = (int)std::round(relativeAngle / detentSpacing);
    return closestDetent;
}

int SimpleFOCMotorService::getCurrentHapticItemIfNearCenter(LoopValues values, float threshold_degrees) {
    if (!detentCount_) {
        return 0;
    }
    
    float currentAngle = values.angle;
    float detentSpacing = detentSpacingDeg_;
    
    // Find the closest detent using the pre-calculated start offset
    float relativeAngle = currentAngle - detentStartOffsetAngle_;
    int closestDetent = (int)std::round(relativeAngle / detentSpacing);
    
    // Calculate the exact center angle of this detent
    float detentCenterAngle = detentStartOffsetAngle_ + (closestDetent * detentSpacing);
    
    // Calculate distance from the detent center
    float distanceFromCenter = abs(currentAngle - detentCenterAngle);
    
    // Normalize distance to account for wraparound
    while (distanceFromCenter > detentSpacing / 2.0f) {
        distanceFromCenter -= detentSpacing;
    }
    
    // Only return the detent index if we're within the threshold of the center
    if (distanceFromCenter <= threshold_degrees) {
        return closestDetent;
    }
    
    // Return -1 if we're not close enough to any detent center
    return -1;
}

float SimpleFOCMotorService::getCenterOfClosestHapticItem(LoopValues values) {
    if (!detentCount_) {
        return 0.0f;
    }
    float detentSpacing = detentSpacingDeg_;
    int closestDetent = getClosestHapticItem(values);
    float detentCenter = detentStartOffsetAngle_ + (closestDetent * detentSpacing);

    return detentCenter;
}

float SimpleFOCMotorService::getDistanceFromCenterOfClosestHapticItem(LoopValues values) {
    if (!detentCount_) {
        return 0.0f;
    }
    float detentSpacing = detentSpacingDeg_;
    float currentAngle = values.angle;
    float detentCenter = getCenterOfClosestHapticItem(values);
    
    // Calculate distance from detent center
    float distanceFromCenter = currentAngle - detentCenter;
    
    // Normalize distance to [-detentSpacing/2, detentSpacing/2]
    while (distanceFromCenter > detentSpacing / 2.0f) {
        distanceFromCenter -= detentSpacing;
    }
    while (distanceFromCenter < -detentSpacing / 2.0f) {
        distanceFromCenter += detentSpacing;
    }
    return distanceFromCenter;
}

float SimpleFOCMotorService::getTorqueValueForDetents(LoopValues values) {
    // Calculate detent positions based on rotation direction

    if (!detentCount_) {
        return 0.0f;
    }
    
    float currentAngle = values.angle;
    float velocity = values.velocity;

    // ESP_LOGI(TAG, "Angle: %.1f°", 
    //     currentAngle);
    
    // Calculate distance from detent center
    float distanceFromCenter = getDistanceFromCenterOfClosestHapticItem(values);

    float detentSpacing = detentSpacingDeg_;
    
    // Calculate window size ensuring at least 50% dead space between detents
    float maxWindowSize = detentSpacing * 0.25f;  // 25% on each side = 50% total
    float minWindowSize = detentSpacing * 0.05f;  // 5% on each side = 10% total (minimum)
    
    // Use the smaller of: 10% of detent spacing OR 25% of detent spacing
    // This ensures we never exceed 50% total window size
    float windowSize = std::min(detentSpacing * 0.1f, maxWindowSize);
    
    // Ensure minimum window size for very small detent spacings
    windowSize = std::max(windowSize, minWindowSize);
    
    float peakTorque = strength_;
    
    // If we're outside the detent window, no torque
    if (abs(distanceFromCenter) > windowSize) {
        return 0.0f;
    }
    
    float torque = 0.0f;
    
    // Determine if we're approaching or leaving the detent based on velocity and position
    bool isApproaching = (velocity > 0 && distanceFromCenter < 0) || 
                         (velocity < 0 && distanceFromCenter > 0);
    
    if (isApproaching) {
        // We're approaching the detent - apply opposing torque
        // Scale from 0 at window edge to peakTorque at center
        float progress = (windowSize - abs(distanceFromCenter)) / windowSize;
        torque = peakTorque * progress;
        
        // Apply direction based on velocity (oppose movement)
        if (velocity > 0) {
            torque = -torque;  // Negative torque opposes clockwise movement
        } else {
            torque = torque;   // Positive torque opposes counter-clockwise movement
        }
    } else {
        // We're leaving the detent - apply aiding torque
        // Start at 50% of peak and scale down to 0
        float progress = abs(distanceFromCenter) / windowSize;
        torque = peakTorque * 0.5f * (1.0f - progress);
        
        // Apply direction based on velocity (aid movement)
        if (velocity > 0) {
            torque = torque;   // Positive torque aids clockwise movement
        } else {
            torque = -torque;  // Negative torque aids counter-clockwise movement
        }
    }
    
    // Scale torque by velocity to make it feel more responsive
    float velocityScale = std::min(velocity / 100.0f, 1.0f);  // Scale with velocity, cap at 1.0
    torque *= velocityScale;
    
    
    
    // Additional debug for offset-based detents
    // ESP_LOGI(TAG, "Detent calc: angle=%.1f°, offset=%.1f°, relative=%.1f°, center=%.1f°", 
    //          currentAngle, detentStartOffsetAngle_, relativeAngle, detentCenter);
    
    return torque;
}

float SimpleFOCMotorService::getTorqueValueForSnapPoints(LoopValues values) {
    // Early exit if no detents configured
    if (!detentCount_) {
        return 0.0f;
    }

    float currentAngle = values.angle;
    float velocity = values.velocity;
    
    // EARLY EXIT 1: Don't calculate if moving too fast (anti-jitter)
    if (abs(velocity) > 500.0f) {
        return 0.0f;
    }
    
    // EARLY EXIT 2: Don't calculate if velocity is very low (prevent constant calculations)
    if (abs(velocity) < 1.0f) {
        return 0.0f;
    }

    float torque = 0.0f;  // Initialize torque variable
    float centerOfClosestHapticItem = getCenterOfClosestHapticItem(values);
    float detentSpacing = detentSpacingDeg_;
    float distanceFromCenter = abs(currentAngle - centerOfClosestHapticItem);
    if (distanceFromCenter < 1.0f) {
        return 0.0f;
    }
    
    // Get actual movement direction from velocity
    HapticDirection movementDirection = values.direction;
    
    // Check for direction change
    uint32_t currentTime = esp_timer_get_time() / 1000;  // Convert to milliseconds
    bool directionChanged = false;
    
    if (lastSnapDirection_ != STATIONARY && lastSnapDirection_ != movementDirection) {
        // Direction changed - record the time
        lastDirectionChangeTime_ = currentTime;
        directionChanged = true;
    }
    
    // Update last direction
    lastSnapDirection_ = movementDirection;
    
    float multiplier = distanceFromCenter / detentSpacing;

    if (currentAngle > centerOfClosestHapticItem) {
        torque = -strength_ * multiplier;
    } else {
        torque = strength_ * multiplier;
    }
    
    // Apply direction change penalty if within settle time
    if (directionChanged || (currentTime - lastDirectionChangeTime_) < DIRECTION_SETTLE_TIME_MS) {
        torque *= 0.75f;  // Reduce torque by 50% during direction changes
    }

    return torque;
}

bool SimpleFOCMotorService::isOutOfBounds(LoopValues values) {
    // No end stops configured = never out of bounds
    if (endStopType_ == NONE) {
        return false;
    }
    
    float globalAngle = values.globalAngle;
    
    // Always use global angle for consistent end stop behavior
    // This works correctly for both single and multi-revolution end stops
    float checkAngle = globalAngle;
    
    // Check if we're outside the end stop range in the new coordinate system
    bool belowLowerBound = checkAngle < firstEndStopAngle_;
    bool aboveUpperBound = checkAngle > secondEndStopAngle_;
    
    // if (belowLowerBound || aboveUpperBound) {
    //     ESP_LOGI(TAG, "Out of bounds: global=%.1f°, range=[%.1f°, %.1f°]", 
    //              checkAngle, firstEndStopAngle_, secondEndStopAngle_);
    // }
    
    return belowLowerBound || aboveUpperBound;
}

void SimpleFOCMotorService::task() {
    ESP_LOGI(TAG, "SimpleFOC motor task started with running=%d status", running_);
    
    // Reset temperature status to normal on startup
    resetTemperatureStatus();
    
    TickType_t lastWakeTime = xTaskGetTickCount();
    
    // Calculate frequency in ticks, ensuring at least 1 tick
    // For 4000Hz: 1000ms/4000 = 0.25ms per cycle
    const TickType_t frequency = std::max(static_cast<TickType_t>(1), pdMS_TO_TICKS(1000) / cfg_.loop_hz);
    
    ESP_LOGI(TAG, "Motor control loop running at %d Hz (frequency=%lu ticks)", 
             cfg_.loop_hz, (unsigned long)frequency);
    
    while (running_) {
        // Check temperature status (non-blocking)
        checkTemperatureStatus();
        
        // Process haptic events (non-blocking)
        processHapticEvents();
        
        // Run FOC loop
        motor_->loopFOC();
        LoopValues values = getLoopValues(motor_, sensor_);
        
        // Update current item index for event tracking - only when near detent center
        static int32_t last_stable_item_index = -1;
        int32_t new_item_index = getCurrentHapticItemIfNearCenter(values, 0.75f);
        
        // Only update if we're near a detent center and it's different from last stable index
        if (new_item_index != -1 && new_item_index != last_stable_item_index) {
            current_item_index_ = new_item_index;
            last_stable_item_index = new_item_index;
        }
        
        // Generate events based on state changes
        generateEvents(values);
        
        if (isOutOfBounds(values)) {
            float torque = getEndStopTorqueValue(values);
            torque = applyTemperatureScaling(torque);  // Apply temperature scaling
            motor_->move(torque);
        } else if (snapDetents_) {
            float torqueOutput = getTorqueValueForSnapPoints(values);
            torqueOutput = applyTemperatureScaling(torqueOutput);  // Apply temperature scaling
            motor_->move(torqueOutput);
        } else {
            float torqueOutput = getTorqueValueForDetents(values);
            torqueOutput = applyTemperatureScaling(torqueOutput);  // Apply temperature scaling
            motor_->move(torqueOutput);
        }
        
        // Update last item index for next iteration
        last_item_index_ = current_item_index_;
        
        vTaskDelayUntil(&lastWakeTime, frequency);
    }
    
    ESP_LOGI(TAG, "SimpleFOC motor task stopped");
}

// ---- Real-time haptic configuration methods ----

float SimpleFOCMotorService::radToDeg(float rad) {
    return rad * 180.0f / M_PI;
}

// ---- Temperature monitoring integration ----

void SimpleFOCMotorService::setTemperatureQueue(QueueHandle_t queue) {
    temperature_queue_ = queue;
    ESP_LOGI(TAG, "Temperature queue set for motor service");
}

TemperatureStatus SimpleFOCMotorService::getCurrentTemperatureStatus() const {
    return current_temp_status_;
}

void SimpleFOCMotorService::checkTemperatureStatus() {
    if (!temperature_queue_) {
        return;  // No temperature monitoring available
    }
    
    TemperatureData data;
    // Check queue non-blocking (don't wait)
    if (xQueueReceive(temperature_queue_, &data, 0) == pdTRUE) {
        current_temperature_ = data.temperature;
        current_temp_status_ = data.status;
        
        // Log temperature status changes
        static TemperatureStatus last_status = TEMP_NORMAL;
        if (current_temp_status_ != last_status) {
            ESP_LOGI(TAG, "Temperature status changed: %d -> %d (%.1f°C)", 
                     last_status, current_temp_status_, current_temperature_);
            last_status = current_temp_status_;
        }
    }
}

float SimpleFOCMotorService::applyTemperatureScaling(float torque) {
    switch (current_temp_status_) {
        case TEMP_CRITICAL:
            ESP_LOGE(TAG, "TEMPERATURE CRITICAL: Motor disabled (%.1f°C)", current_temperature_);
            return 0.0f;  // Emergency shutdown
            
        case TEMP_WARNING:
            // Reduce torque proportionally (50% reduction)
            torque *= 0.5f;
            ESP_LOGI(TAG, "Temperature warning: Torque reduced to 50%% (%.1f°C)", current_temperature_);
            break;
            
        case TEMP_COOLDOWN:
            ESP_LOGI(TAG, "Temperature cooldown: Resuming normal operation (%.1f°C)", current_temperature_);
            // Resume normal operation
            break;
            
        case TEMP_NORMAL:
        default:
            // Normal operation
            break;
    }
    
    return torque;
}

void SimpleFOCMotorService::resetTemperatureStatus() {
    current_temp_status_ = TEMP_NORMAL;
    current_temperature_ = 25.0f;
    ESP_LOGI(TAG, "Temperature status manually reset to normal");
}

// ---- Event callback methods ----

void SimpleFOCMotorService::setAngleChangeCallback(AngleChangeCallback callback) {
    angle_change_callback_ = callback;
}

void SimpleFOCMotorService::setDetentReachedCallback(DetentReachedCallback callback) {
    detent_reached_callback_ = callback;
}

void SimpleFOCMotorService::setSnapPointReachedCallback(SnapPointReachedCallback callback) {
    snap_point_reached_callback_ = callback;
}

void SimpleFOCMotorService::setEndStopReachedCallback(EndStopReachedCallback callback) {
    end_stop_reached_callback_ = callback;
}

void SimpleFOCMotorService::generateEvents(LoopValues values) {
    // Use the already jitter-compensated values from getLoopValues()
    // These values are already filtered: actualAngle only changes when velocity > 10°/s OR angle change > 0.3°
    static uint32_t last_angle_event_time = 0;
    static float last_angle = 0.0f;
    static float last_global_angle = 0.0f;
    uint32_t current_time = esp_timer_get_time() / 1000; // Convert to milliseconds

    float currentAngle = roundf(values.angle * 10.0f) / 10.0f;
    float currentGlobalAngle = roundf(values.globalAngle * 10.0f) / 10.0f;
    float error = 0.3f;
    
    // Check if the already-filtered values have changed and throttle to every 50ms
    bool values_changed = abs(currentAngle - last_angle) > error || abs(currentGlobalAngle - last_global_angle) > error;
    
    if (values_changed && (current_time - last_angle_event_time > 50)) {
        if (angle_change_callback_) {
            float angle_past_item = getDistanceFromCenterOfClosestHapticItem(values);
            angle_change_callback_(values.angle, values.globalAngle, current_item_index_, 
                                 last_item_index_, static_cast<int32_t>(values.direction), angle_past_item);
        }
        last_angle_event_time = current_time;
        last_angle = currentAngle;
        last_global_angle = currentGlobalAngle;
    }
    
    // Generate detent/snap/end stop events when item index changes
    if (current_item_index_ != last_item_index_ && last_item_index_ != -1) {
        float angle_past_item = getDistanceFromCenterOfClosestHapticItem(values);
        
        if (isOutOfBounds(values)) {
            // End stop reached - calculate distance from actual end stop
            if (end_stop_reached_callback_) {
                float end_stop_angle_past = 0.0f;
                float globalAngle = values.globalAngle;
                
                if (globalAngle < firstEndStopAngle_) {
                    // Past first end stop (rotated counter-clockwise past it)
                    end_stop_angle_past = firstEndStopAngle_ - globalAngle;
                } else if (globalAngle > secondEndStopAngle_) {
                    // Past second end stop (rotated clockwise past it)
                    end_stop_angle_past = globalAngle - secondEndStopAngle_;
                }
                
                end_stop_reached_callback_(values.angle, values.globalAngle, current_item_index_,
                                         last_item_index_, static_cast<int32_t>(values.direction), end_stop_angle_past);
            }
        } else if (snapDetents_) {
            // Snap point reached
            if (snap_point_reached_callback_) {
                snap_point_reached_callback_(values.angle, values.globalAngle, current_item_index_,
                                           last_item_index_, static_cast<int32_t>(values.direction), angle_past_item);
            }
        } else {
            // Detent reached - use exact detent center angle instead of current angle
            if (detent_reached_callback_) {
                float detent_center_angle = getCenterOfClosestHapticItem(values);
                detent_reached_callback_(detent_center_angle, values.globalAngle, current_item_index_,
                                       last_item_index_, static_cast<int32_t>(values.direction), angle_past_item);
            }
        }
    }
    
    // Generate end stop events continuously while out of bounds (for visual feedback)
    static bool was_out_of_bounds = false;
    bool currently_out_of_bounds = isOutOfBounds(values);
    
    if (currently_out_of_bounds && (!was_out_of_bounds || values_changed)) {
        // Send end stop event while out of bounds for visual feedback
        if (end_stop_reached_callback_) {
            // Calculate distance from the actual end stop we're past
            float angle_past_item = 0.0f;
            float globalAngle = values.globalAngle;
            
            if (globalAngle < firstEndStopAngle_) {
                // Past first end stop (rotated counter-clockwise past it)
                angle_past_item = firstEndStopAngle_ - globalAngle;
            } else if (globalAngle > secondEndStopAngle_) {
                // Past second end stop (rotated clockwise past it)
                angle_past_item = globalAngle - secondEndStopAngle_;
            }
            
            end_stop_reached_callback_(values.angle, values.globalAngle, current_item_index_,
                                     last_item_index_, static_cast<int32_t>(values.direction), angle_past_item);
        }
    }
    
    was_out_of_bounds = currently_out_of_bounds;
}

bool SimpleFOCMotorService::setHaptics(Haptics haptics) {
    ESP_LOGI(TAG, "setHaptics called with configId: '%s', angle: %.1f", haptics.configId.c_str(), haptics.angle);
    
    // ===== VALIDATION PHASE =====
    // Validate all inputs before setting any values
    
    // Validate configId (must be 1-10 characters)
    if (haptics.configId.empty() || haptics.configId.length() > 10) {
        ESP_LOGE(TAG, "Invalid configId: '%s' (must be 1-10 characters)", haptics.configId.c_str());
        return false;
    }
    
    // Validate angle (must be 0-360)
    if (haptics.angle < 0.0f || haptics.angle >= 360.0f) {
        ESP_LOGE(TAG, "Invalid angle: %.1f° (must be 0-360)", haptics.angle);
        return false;
    }

    // Validate end stop configuration
    if (!haptics.firstEndStop.has_value() && haptics.secondEndStop.has_value()) {
        ESP_LOGE(TAG, "Second end stop provided without first end stop");
        return false;
    }
    
    // Validate end stops - either single end stop or both first/second end stops
    bool hasEndStops = false;
    float firstEndStopAngle = 0.0f;
    float secondEndStopAngle = 0.0f;
    
    if (haptics.firstEndStop.has_value() && !haptics.secondEndStop.has_value()) {
        // Single end stop creates symmetric barriers
        float singleAngle = haptics.firstEndStop.value();
        if (singleAngle < 0.0f || singleAngle >= 360.0f) {
            ESP_LOGE(TAG, "Invalid single end stop angle: %.1f° (must be 0-360)", singleAngle);
            return false;
        }
        
        firstEndStopAngle = singleAngle;
        secondEndStopAngle = singleAngle + 360.0f;  // Create symmetric barrier 360° later
        hasEndStops = true;
        
        ESP_LOGI(TAG, "Single end stop configured: %.1f° (creates barriers at %.1f° and %.1f°)", 
                 singleAngle, firstEndStopAngle, secondEndStopAngle);
                 
    } else if (haptics.firstEndStop.has_value() && haptics.secondEndStop.has_value()) {
        // Traditional dual end stops
        float firstAngle = haptics.firstEndStop.value();
        if (firstAngle < 0.0f || firstAngle >= 360.0f) {
            ESP_LOGE(TAG, "Invalid first end stop angle: %.1f° (must be 0-360)", firstAngle);
            return false;
        }
        firstEndStopAngle = firstAngle;

        float secondAngle = haptics.secondEndStop.value();
        if (secondAngle < 0.0f || secondAngle >= 360.0f) {
            ESP_LOGE(TAG, "Invalid second end stop angle: %.1f° (must be 0-360)", secondAngle);
            return false;
        }
        
        if (secondAngle <= firstEndStopAngle) {
            ESP_LOGE(TAG, "Second end stop (%.1f°) must be greater than first end stop (%.1f°)", 
                secondAngle, firstEndStopAngle);
            return false;
        }
        secondEndStopAngle = secondAngle;
        hasEndStops = true;
    }
    
    // Validate revolutions offset if provided
    bool hasRevolutionsOffset = false;
    int revolutionsOffset = 0;
    if (haptics.globalAngleRevolutionsOffset.has_value()) {
        int offset = haptics.globalAngleRevolutionsOffset.value();
        if (offset < 0) {
            ESP_LOGE(TAG, "Invalid revolutions offset: %d (must be >= 0)", offset);
            return false;
        }
        
        // Apply revolutions offset to end stops to span additional revolutions
        if (hasEndStops) {
            // Add extra revolutions to the second end stop
            secondEndStopAngle += (offset * 360.0f);
            ESP_LOGI(TAG, "Applied revolutions offset %d: second end stop adjusted to %.1f°", 
                     offset, secondEndStopAngle);
        }
        
        hasRevolutionsOffset = true;
        revolutionsOffset = offset;
    }
    
    // Validate detent count if provided
    bool hasDetentCount = false;
    int detentCount = 0;
    float detentSpacing = 0.0f;
    if (haptics.detentCount.has_value()) {
        int count = haptics.detentCount.value();
        if (count <= 0 || count > 360) {
            ESP_LOGE(TAG, "Invalid detent count: %d (must be 1-360)", count);
            return false;
        }
        
        // Calculate max possible detents based on end stops
        float maxAngleRange = hasEndStops ? 
            (secondEndStopAngle - firstEndStopAngle) : 360.0f;
        
        if (count > maxAngleRange) {
            ESP_LOGE(TAG, "Detent count %d exceeds available angle range %.1f°", 
                     count, maxAngleRange);
            return false;
        }
        
        hasDetentCount = true;
        detentCount = count;
        
        // Calculate detent spacing: detent count represents total positions (including end stops)
        // So we need (count - 1) intervals between count positions
        if (count > 1) {
            detentSpacing = maxAngleRange / (count - 1);
        } else {
            detentSpacing = 0.0f; // Single position, no spacing needed
        }
    }
    
    // Validate strength if provided
    bool hasStrength = false;
    float strength = 1.5f;  // Default value
    if (haptics.strength.has_value()) {
        float str = haptics.strength.value();
        if (str <= 0.0f || str > 2.0f) {
            ESP_LOGE(TAG, "Invalid strength: %.2f (must be 0.0-2.0)", str);
            return false;
        }
        hasStrength = true;
        strength = str;
    }
    
    // ===== APPLICATION PHASE =====
    // All validation passed, now apply the values
    
    // Store the configuration ID
    currentConfigId_ = haptics.configId;
    
    ESP_LOGI(TAG, "Applying haptic configuration:");
    ESP_LOGI(TAG, "  ConfigId: %s", currentConfigId_.c_str());
    ESP_LOGI(TAG, "  Angle: %.1f°", haptics.angle);
    ESP_LOGI(TAG, "  Revolutions offset: %s", hasRevolutionsOffset ? 
              std::to_string(revolutionsOffset).c_str() : "0");
    ESP_LOGI(TAG, "  First end stop: %s", hasEndStops ? 
              std::to_string(firstEndStopAngle).c_str() : "none");
    ESP_LOGI(TAG, "  Second end stop: %s", hasEndStops ? 
              std::to_string(secondEndStopAngle).c_str() : "none");
    ESP_LOGI(TAG, "  Detent count: %s", hasDetentCount ? 
              std::to_string(detentCount).c_str() : "none");
    ESP_LOGI(TAG, "  Strength: %.2f", strength);
    
    // Calculate and set the offset angle based on current sensor position and desired starting angle
    // We want the current sensor position to become the starting angle in our new coordinate system
    float currentSensorAngle = getRawAngle();
    float desiredStartingAngle = haptics.angle;
    
    // Calculate offset: offset = desiredStartingAngle - currentSensorAngle
    // This makes currentSensorAngle + offset = desiredStartingAngle
    float calculatedOffset = desiredStartingAngle - currentSensorAngle;
    
    // Normalize offset to [0, 360)
    while (calculatedOffset < 0.0f) calculatedOffset += 360.0f;
    while (calculatedOffset >= 360.0f) calculatedOffset -= 360.0f;
    
    setOffsetAngle(calculatedOffset);
    
    ESP_LOGI(TAG, "Sensor at %.1f°, desired start at %.1f°, calculated offset: %.1f°", 
             currentSensorAngle, desiredStartingAngle, calculatedOffset);
    
    // Set revolutions offset and calculate initial global angle
    revolutionsOffset_ = revolutionsOffset;
    if (hasRevolutionsOffset) {
        // Calculate the target global angle: (revolutions * 360) + angle
        float targetGlobalAngle = (revolutionsOffset * 360.0f) + haptics.angle;
        setGlobalAngle(targetGlobalAngle);
        ESP_LOGI(TAG, "Set initial global angle to %.1f° (revolutions: %d, angle: %.1f°)", 
                 targetGlobalAngle, revolutionsOffset, haptics.angle);
    }
    
    // Determine end stop type for efficient loop processing
    if (hasEndStops) {
        // Store end stop angles as absolute values in the new coordinate system
        // These are the target angles where end stops should trigger
        firstEndStopAngle_ = firstEndStopAngle;
        secondEndStopAngle_ = secondEndStopAngle;
        
        ESP_LOGI(TAG, "End stop angles (absolute in new coordinate system): %.1f° to %.1f°", 
                 firstEndStopAngle, secondEndStopAngle);
        
        // Check if end stops span multiple revolutions
        float endStopRange = secondEndStopAngle - firstEndStopAngle;
        if (endStopRange > 360.0f) {
            endStopType_ = GLOBAL;  // Multi-revolution end stops
            ESP_LOGI(TAG, "End stop type: GLOBAL (range: %.1f° to %.1f°, span: %.1f°)", 
                     firstEndStopAngle, secondEndStopAngle, endStopRange);
        } else {
            endStopType_ = LOCAL;  // Single-revolution end stops
            ESP_LOGI(TAG, "End stop type: LOCAL (range: %.1f° to %.1f°, span: %.1f°)", 
                     firstEndStopAngle, secondEndStopAngle, endStopRange);
        }
    } else {
        endStopType_ = NONE;  // No end stops configured
        ESP_LOGI(TAG, "End stop type: NONE (no end stops)");
    }
    
    // Set detent configuration
    if (hasDetentCount) {
        detentCount_ = detentCount;
        detentSpacingDeg_ = detentSpacing;
        
        // Calculate detent start offset angle for efficient loop processing
        // Always set this value - it will be 0.0f when no end stops are configured
        if (hasEndStops) {
            // With end stops: detents start at first end stop
            detentStartOffsetAngle_ = firstEndStopAngle;
            ESP_LOGI(TAG, "Detent start offset: %.1f° (first end stop)", detentStartOffsetAngle_);
        } else {
            // No end stops or single end stop: detents start at 0°
            detentStartOffsetAngle_ = 0.0f;
            ESP_LOGI(TAG, "Detent start offset: 0.0° (full circle)");
        }
    }
    
    // Set strength
    strength_ = strength;
    snapDetents_ = haptics.snapDetents.value_or(false);
    
    ESP_LOGI(TAG, "Snap detents: %s", snapDetents_ ? "ENABLED" : "DISABLED");
    ESP_LOGI(TAG, "Haptic configuration applied successfully - returning true");
    return true;
}

void SimpleFOCMotorService::setDetentCount(int detentCount) {
    if (detentCount > 0 && detentCount <= 360) {
        detentCount_ = detentCount;
        detentSpacingDeg_ = 360.0f / detentCount;
        ESP_LOGI(TAG, "Detent count changed to %d", detentCount);
    } else {
        ESP_LOGW(TAG, "Invalid detent count: %d (must be 1-360)", detentCount);
    }
}

void SimpleFOCMotorService::enableHaptics(bool enabled) {
    // TODO:
}

// ---- Angle offset system methods ----

void SimpleFOCMotorService::setOffsetAngle(float angle) {
    // Normalize the offset angle to [0, 360)
    while (angle < 0.0f) angle += 360.0f;
    while (angle >= 360.0f) angle -= 360.0f;
    
    offsetAngle_ = angle;
    
    // Reset global angle tracking when offset changes
    // This ensures the global angle starts from the new virtual origin
    globalAngle_ = 0.0f;
    globalAngleInitialized_ = false;
    
    ESP_LOGI(TAG, "Offset angle set to %.1f°, global angle reset", offsetAngle_);
}

float SimpleFOCMotorService::getOffsetAngle() const {
    return offsetAngle_;
}

float SimpleFOCMotorService::getRawAngle() const {
    if (!sensor_) return 0.0f;
    
    float rawAngleDeg = const_cast<SimpleFOCMotorService*>(this)->getSensorAngle(sensor_);  // Direct conversion to avoid const issue
    
    // Normalize to [0, 360)
    while (rawAngleDeg < 0.0f) rawAngleDeg += 360.0f;
    while (rawAngleDeg >= 360.0f) rawAngleDeg -= 360.0f;
    
    return rawAngleDeg;
}

// ---- Global angle system methods ----

void SimpleFOCMotorService::setGlobalAngle(float angle) {
    globalAngle_ = angle;
    globalAngleInitialized_ = true;
    ESP_LOGI(TAG, "Global angle set to %.1f°", globalAngle_);
}

float SimpleFOCMotorService::getGlobalAngle() const {
    return globalAngle_;
}

void SimpleFOCMotorService::resetGlobalAngle() {
    globalAngle_ = 0.0f;
    globalAngleInitialized_ = false;
    ESP_LOGI(TAG, "Global angle reset to 0°");
}

std::string SimpleFOCMotorService::getCurrentConfigId() const {
    return currentConfigId_;
}

Haptics SimpleFOCMotorService::getCurrentHaptics() const {
    Haptics currentHaptics = {
        .configId = currentConfigId_,
        .angle = 180.0f,  // Default angle
        .detentCount = detentCount_,
        .snapDetents = snapDetents_,
        .strength = strength_,
        .firstEndStop = (firstEndStopAngle_ > 0.0f) ? std::optional<float>(firstEndStopAngle_) : std::nullopt,
        .secondEndStop = (secondEndStopAngle_ > 0.0f) ? std::optional<float>(secondEndStopAngle_) : std::nullopt,
        .globalAngleRevolutionsOffset = std::nullopt
    };
    return currentHaptics;
}

bool SimpleFOCMotorService::setMotorConfig(MotorConfig config) {
    ESP_LOGI(TAG, "setMotorConfig called with enabled: %s", 
             config.enabled ? "true" : "false");
    
    // ===== VALIDATION PHASE =====
    // Validate all inputs before setting any values
    
    // Validate maxTorque (must be 0.0-10.0)
    if (config.maxTorque < 0.0f || config.maxTorque > 10.0f) {
        ESP_LOGE(TAG, "Invalid maxTorque: %.2f (must be 0.0-10.0)", config.maxTorque);
        return false;
    }
    
    // Validate velocityLimit (must be 0.0-10000.0)
    if (config.velocityLimit < 0.0f || config.velocityLimit > 10000.0f) {
        ESP_LOGE(TAG, "Invalid velocityLimit: %.2f (must be 0.0-10000.0)", config.velocityLimit);
        return false;
    }
    
    // Validate PID gains
    if (config.pidGains.p < 0.0f || config.pidGains.p > 100.0f) {
        ESP_LOGE(TAG, "Invalid PID P gain: %.2f (must be 0.0-100.0)", config.pidGains.p);
        return false;
    }
    if (config.pidGains.i < 0.0f || config.pidGains.i > 100.0f) {
        ESP_LOGE(TAG, "Invalid PID I gain: %.2f (must be 0.0-100.0)", config.pidGains.i);
        return false;
    }
    if (config.pidGains.d < 0.0f || config.pidGains.d > 100.0f) {
        ESP_LOGE(TAG, "Invalid PID D gain: %.2f (must be 0.0-100.0)", config.pidGains.d);
        return false;
    }
    if (config.pidGains.outputRamp < 0.0f || config.pidGains.outputRamp > 50000.0f) {
        ESP_LOGE(TAG, "Invalid PID output ramp: %.2f (must be 0.0-50000.0)", config.pidGains.outputRamp);
        return false;
    }
    if (config.pidGains.limit < 0.0f || config.pidGains.limit > 50.0f) {
        ESP_LOGE(TAG, "Invalid PID limit: %.2f (must be 0.0-50.0)", config.pidGains.limit);
        return false;
    }
    
    // ===== APPLICATION PHASE =====
    // All validation passed, now apply the values
    
    ESP_LOGI(TAG, "Applying motor configuration:");
    ESP_LOGI(TAG, "  Enabled: %s", config.enabled ? "true" : "false");
    ESP_LOGI(TAG, "  Max Torque: %.2f", config.maxTorque);
    ESP_LOGI(TAG, "  Velocity Limit: %.2f", config.velocityLimit);
    ESP_LOGI(TAG, "  Calibration Status: %s", config.calibrationStatus ? "calibrated" : "not calibrated");
    ESP_LOGI(TAG, "  PID Gains: P=%.2f, I=%.2f, D=%.2f", 
             config.pidGains.p, config.pidGains.i, config.pidGains.d);
    ESP_LOGI(TAG, "  PID Limits: ramp=%.2f, limit=%.2f", 
             config.pidGains.outputRamp, config.pidGains.limit);
    
    // Apply motor configuration
    motorEnabled_ = config.enabled;
    motorMaxTorque_ = config.maxTorque;
    motorVelocityLimit_ = config.velocityLimit;
    motorCalibrationStatus_ = config.calibrationStatus;
    
    // Apply PID gains
    motorPidGains_.p = config.pidGains.p;
    motorPidGains_.i = config.pidGains.i;
    motorPidGains_.d = config.pidGains.d;
    motorPidGains_.outputRamp = config.pidGains.outputRamp;
    motorPidGains_.limit = config.pidGains.limit;
    
    // Apply to motor if it exists
    if (motor_) {
        motor_->voltage_limit = motorMaxTorque_;
        motor_->velocity_limit = motorVelocityLimit_;
        
        // Apply PID gains
        motor_->PID_velocity.P = motorPidGains_.p;
        motor_->PID_velocity.I = motorPidGains_.i;
        motor_->PID_velocity.D = motorPidGains_.d;
        motor_->PID_velocity.output_ramp = motorPidGains_.outputRamp;
        motor_->PID_velocity.limit = motorPidGains_.limit;
        
        ESP_LOGI(TAG, "Motor configuration applied to SimpleFOC motor");
    }
    
    ESP_LOGI(TAG, "Motor configuration applied successfully - returning true");
    return true;
}

MotorConfig SimpleFOCMotorService::getCurrentMotorConfig() const {
    MotorConfig currentMotorConfig = {
        .enabled = motorEnabled_,
        .maxTorque = motorMaxTorque_,
        .velocityLimit = motorVelocityLimit_,
        .calibrationStatus = motorCalibrationStatus_,
        .pidGains = {
            .p = motorPidGains_.p,
            .i = motorPidGains_.i,
            .d = motorPidGains_.d,
            .outputRamp = motorPidGains_.outputRamp,
            .limit = motorPidGains_.limit
        }
    };
    return currentMotorConfig;
}

void SimpleFOCMotorService::applyTorque(float torque) {
    if (motor_) {
        motor_->move(torque);
        ESP_LOGI(TAG, "Applied torque: %.2f", torque);
    } else {
        ESP_LOGE(TAG, "Cannot apply torque - motor not initialized");
    }
}

void SimpleFOCMotorService::queueHapticEvent(float intensity, uint32_t duration_ms) {
    if (!haptic_event_queue_) {
        ESP_LOGE(TAG, "Haptic event queue not initialized");
        return;
    }
    
    uint32_t now_ms = static_cast<uint32_t>(esp_timer_get_time() / 1000ULL);
    HapticEvent event = {
        .intensity = intensity,
        .duration_ms = duration_ms,
        .timestamp_ms = now_ms
    };
    
    BaseType_t result = xQueueSend(haptic_event_queue_, &event, 0); // Non-blocking
    if (result == pdPASS) {
        ESP_LOGI(TAG, "Queued haptic event: intensity=%.2f, duration=%ums", intensity, duration_ms);
    } else {
        ESP_LOGW(TAG, "Failed to queue haptic event (queue full)");
    }
}

void SimpleFOCMotorService::processHapticEvents() {
    if (!haptic_event_queue_) {
        return;
    }
    
    uint32_t current_time = static_cast<uint32_t>(esp_timer_get_time() / 1000ULL); // Convert to ms
    
    // Check if we have an active haptic event that needs to be stopped
    if (haptic_event_active_) {
        if (current_time - current_haptic_event_.timestamp_ms >= current_haptic_event_.duration_ms) {
            // Stop the haptic event
            if (motor_) {
                motor_->move(0.0f);
            }
            haptic_event_active_ = false;
            ESP_LOGI(TAG, "Haptic event completed");
        }
    }
    
    // Check for new haptic events (non-blocking)
    HapticEvent new_event;
    if (xQueueReceive(haptic_event_queue_, &new_event, 0) == pdPASS) {
        // Start new haptic event
        if (motor_) {
            float torque = new_event.intensity * 2.0f; // Scale intensity to torque
            motor_->move(torque);
            current_haptic_event_ = new_event;
            haptic_event_active_ = true;
            ESP_LOGI(TAG, "Started haptic event: intensity=%.2f, duration=%ums", 
                     new_event.intensity, new_event.duration_ms);
        }
    }
}
