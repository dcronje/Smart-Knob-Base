#pragma once

#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "esp_err.h"
#include "esp_log.h"
#include "esp_simplefoc.h"
#include "constants.h"
#include "temperature_types.h"
#include "service_interface.h"
#include <functional>

// Service that runs the high-rate FOC control loop using ESP SimpleFOC

enum HapticDirection {
    CLOCKWISE,
    COUNTER_CLOCKWISE,
    STATIONARY,
};

enum EndStopType {
    NONE,           // No end stops - unlimited rotation
    LOCAL,         // Double end stops within single revolution (0-360°)
    GLOBAL,  // Double end stops spanning multiple revolutions (>360°)
};

struct LoopValues {
    float angle;                    // Wrapped angle [0, 360)
    float globalAngle;              // Global angle (can exceed 360°)
    float velocity;
    HapticDirection direction;
};

struct Haptics {
    std::string configId;                           // Configuration identifier (max 10 chars)
    float angle;
    std::optional<int> detentCount;
    std::optional<bool> snapDetents;
    std::optional<float> strength;
    std::optional<float> firstEndStop; 
    std::optional<float> secondEndStop;
    std::optional<int> globalAngleRevolutionsOffset;  // Multi-revolution offset
};

struct MotorConfig {
    bool enabled;                                    // Motor enabled/disabled
    float maxTorque;                                 // Maximum torque output (0.0-10.0)
    float velocityLimit;                             // Velocity limit (0.0-10000.0)
    bool calibrationStatus;                          // Calibration status
    struct PIDGains {
        float p;                                     // Proportional gain
        float i;                                     // Integral gain  
        float d;                                     // Derivative gain
        float outputRamp;                            // Output ramp
        float limit;                                 // Output limit
    } pidGains;
};

class SimpleFOCMotorService : public ServiceInterface {
public:

    struct Config {
        int   loop_hz      = 4000;   // control rate
        float friction     = 0.02f;  // Coulomb friction (normalized)
        float torque_limit = 0.90f;  // clamp on total torque
        float start_offset = 0.0f;   // virtual origin [rad]
        int   pole_pairs  = 7;       // motor pole pairs
        float voltage_limit = 5.0f;  // motor voltage limit
        float max_torque  = 5.0f;    // maximum torque output
    };
    // Construct with config
    SimpleFOCMotorService(const Config& cfg)
    : cfg_(cfg) {}
    
    // Construct with default config
    SimpleFOCMotorService()
    : SimpleFOCMotorService(Config{}) {}

    // ---- Setup / control ----
    void setConfig(const Config& c);
    
    // ServiceInterface implementation
    esp_err_t initialize() override;
    esp_err_t startService() override;
    esp_err_t stopService() override;
    bool isReady() const override;
    const char* getServiceName() const override;
    
    // Legacy methods for backward compatibility
    esp_err_t start(UBaseType_t task_prio = 8, BaseType_t core = 0);
    void      stop();
    
    // Get current motor state
    float getVelocity() const;
    float getAngle() const;

    bool setHaptics(Haptics haptics);
    bool setMotorConfig(MotorConfig config);

    void setDetentCount(int detentCount);      // Change number of detents on the fly
    void enableHaptics(bool enabled);           // Enable/disable haptics on the fly

    float getRawAngle() const;                  // Get raw sensor angle (without offset)
    
    // ---- Temperature monitoring integration ----
    void setTemperatureQueue(QueueHandle_t queue);  // Set queue for temperature updates
    TemperatureStatus getCurrentTemperatureStatus() const;  // Get current temperature status
    void resetTemperatureStatus();  // Force reset temperature status to normal
    void checkTemperatureStatus();  // Check temperature status from queue
    float applyTemperatureScaling(float torque);  // Apply temperature scaling to torque
    
    // ---- Event callbacks ----
    typedef void (*AngleChangeCallback)(float angle, float global_angle, int32_t item_index, int32_t prev_item_index, int32_t rotation_direction, float angle_past_item);
    typedef void (*DetentReachedCallback)(float angle, float global_angle, int32_t item_index, int32_t prev_item_index, int32_t rotation_direction, float angle_past_item);
    typedef void (*SnapPointReachedCallback)(float angle, float global_angle, int32_t item_index, int32_t prev_item_index, int32_t rotation_direction, float angle_past_item);
    typedef void (*EndStopReachedCallback)(float angle, float global_angle, int32_t item_index, int32_t prev_item_index, int32_t rotation_direction, float angle_past_item);
    
    void setAngleChangeCallback(AngleChangeCallback callback);
    void setDetentReachedCallback(DetentReachedCallback callback);
    void setSnapPointReachedCallback(SnapPointReachedCallback callback);
    void setEndStopReachedCallback(EndStopReachedCallback callback);

    // ---- Angle offset system ----
    void setOffsetAngle(float angle);           // Set virtual origin offset
    float getOffsetAngle() const;               // Get current offset angle
    
    // ---- Global angle system (multi-rotation) ----
    void setGlobalAngle(float angle);           // Set global angle (can exceed 360°)
    float getGlobalAngle() const;               // Get current global angle
    void resetGlobalAngle();                    // Reset global angle to 0
    
    // ---- Configuration ID ----
    std::string getCurrentConfigId() const;     // Get current configuration ID
    
    // ---- Current Haptics Configuration ----
    Haptics getCurrentHaptics() const;          // Get current haptics configuration
    
    // ---- Current Motor Configuration ----
    MotorConfig getCurrentMotorConfig() const;  // Get current motor configuration
    
    // ---- Direct Motor Control ----
    void applyTorque(float torque);  // Apply direct torque for haptic events
    
    // ---- Haptic Event Queue ----
    struct HapticEvent {
        float intensity;
        uint32_t duration_ms;
        uint32_t timestamp_ms;
    };
    
    void queueHapticEvent(float intensity, uint32_t duration_ms = 50);
    void processHapticEvents();  // Call this from the main task loop

private:

    static void task_trampoline(void* arg) { reinterpret_cast<SimpleFOCMotorService*>(arg)->task(); }
    void task();
    
    void spawn_task(UBaseType_t prio, BaseType_t core);

private:
    Config           cfg_{};
    
    // SimpleFOC objects (stack objects like Scott's working code)
    BLDCDriver6PWM*  driver_{nullptr};
    BLDCMotor*       motor_{nullptr};
    MT6701*          sensor_{nullptr};

    // state
    TaskHandle_t     th_{nullptr};
    bool             running_{false};
    bool             initialized_{false};

    // Haptics
    std::string currentConfigId_{"DEFAULT_CFG"};  // Current configuration ID
    int detentCount_{0};
    float firstEndStopAngle_{0.0f};
    float secondEndStopAngle_{0.0f};
    float strength_{1.5f};
    bool snapDetents_{false};
    
    // Motor Configuration
    bool motorEnabled_{true};                                 // Motor enabled/disabled
    float motorMaxTorque_{5.0f};                              // Maximum torque output
    float motorVelocityLimit_{10000.0f};                      // Velocity limit
    bool motorCalibrationStatus_{false};                      // Calibration status
    struct MotorPIDGains {
        float p{4.0f};                                        // Proportional gain
        float i{0.0f};                                        // Integral gain
        float d{0.04f};                                       // Derivative gain
        float outputRamp{10000.0f};                           // Output ramp
        float limit{10.0f};                                   // Output limit
    } motorPidGains_;

    // Calculated
    float detentSpacingDeg_{1.0f};
    float detentStartOffsetAngle_{0.0f};  // Starting angle for detent calculations

    // globals
    float offsetAngle_{0.0f};                   // Virtual origin offset in degrees
    int revolutionsOffset_{0};   
    EndStopType endStopType_{NONE};                // Multi-revolution offset
    
    // Global angle tracking (multi-rotation)
    float globalAngle_{0.0f};                   // Global angle (can exceed 360°)
    float lastWrappedAngle_{0.0f};              // Last wrapped angle for delta calculation
    bool globalAngleInitialized_{false};         // Track if global angle has been initialized
    
    // Direction change detection for snap stability
    HapticDirection lastSnapDirection_{STATIONARY};
    uint32_t lastDirectionChangeTime_{0};
    static constexpr uint32_t DIRECTION_SETTLE_TIME_MS = 100;  // 100ms settle time
    
    // Temperature monitoring
    QueueHandle_t temperature_queue_{nullptr};
    TemperatureStatus current_temp_status_{TEMP_NORMAL};
    float current_temperature_{25.0f};
    
    // Haptic event queue
    QueueHandle_t haptic_event_queue_{nullptr};
    HapticEvent current_haptic_event_{0.0f, 0, 0};
    bool haptic_event_active_{false};
    
    // Event callbacks
    AngleChangeCallback angle_change_callback_{nullptr};
    DetentReachedCallback detent_reached_callback_{nullptr};
    SnapPointReachedCallback snap_point_reached_callback_{nullptr};
    EndStopReachedCallback end_stop_reached_callback_{nullptr};
    
    // Event tracking
    int32_t last_item_index_{-1};
    int32_t current_item_index_{-1};


    float radToDeg(float rad);
    int getClosestHapticItem(LoopValues values);
    int getCurrentHapticItemIfNearCenter(LoopValues values, float threshold_degrees = 0.5f);
    float getCenterOfClosestHapticItem(LoopValues values);
    void generateEvents(LoopValues values);
    float getDistanceFromCenterOfClosestHapticItem(LoopValues values);
    LoopValues getLoopValues(BLDCMotor* motor, MT6701* sensor);
    float getTorqueValueForDetents(LoopValues values);
    float getTorqueValueForSnapPoints(LoopValues values);
    float getEndStopTorqueValue(LoopValues values);
    bool isOutOfBounds(LoopValues values);
    float getSensorAngle(MT6701* sensor);
    
};
