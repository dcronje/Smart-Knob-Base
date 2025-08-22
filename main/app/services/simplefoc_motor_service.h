#pragma once

#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "esp_err.h"
#include "esp_log.h"
#include "esp_simplefoc.h"
#include "constants.h"
#include <functional>

// Service that runs the high-rate FOC control loop using ESP SimpleFOC
class SimpleFOCMotorService {
public:
    using AngleFn = std::function<float()>; // returns mechanical degrees [0..360)

    struct Config {
        int   loop_hz      = 4000;   // control rate
        float friction     = 0.02f;  // Coulomb friction (normalized)
        float torque_limit = 0.90f;  // clamp on total torque
        float start_offset = 0.0f;   // virtual origin [rad]
        int   pole_pairs  = 7;       // motor pole pairs
        float voltage_limit = 5.0f;  // motor voltage limit
        float max_torque  = 5.0f;    // maximum torque output
    };

    // Construct with angle callback and config
    SimpleFOCMotorService(AngleFn get_angle_deg, const Config& cfg)
    : get_angle_deg_(get_angle_deg), cfg_(cfg) {}
    
    // Construct with angle callback only (uses default config)
    SimpleFOCMotorService(AngleFn get_angle_deg)
    : get_angle_deg_(get_angle_deg) {}

    // ---- Setup / control ----
    void setConfig(const Config& c);
    
    // Initialize motor and driver
    esp_err_t initialize();
    
    // Start the motor service
    esp_err_t start(UBaseType_t task_prio = 8, BaseType_t core = 0);
    void      stop();

    // Set torque for haptic feedback
    void setTorque(float torque);
    
    // Get current motor state
    float getVelocity() const;
    float getAngle() const;

private:
    static void task_trampoline(void* arg) { reinterpret_cast<SimpleFOCMotorService*>(arg)->task(); }
    void task();

    // helpers
    static inline float deg2rad(float d) { return d * 3.14159265358979323846f / 180.0f; }
    static inline float rad2deg(float r) { return r * 180.0f / 3.14159265358979323846f; }
    static inline float wrap_pi(float x) {
        const float PI_CONST = 3.14159265358979323846f;
        while (x <= -PI_CONST) x += 2.f*PI_CONST;
        while (x >   PI_CONST) x -= 2.f*PI_CONST;
        return x;
    }
    
    void spawn_task(UBaseType_t prio, BaseType_t core);

private:
    AngleFn          get_angle_deg_{nullptr};
    Config           cfg_{};
    
    // SimpleFOC objects (stack objects like Scott's working code)
    BLDCDriver6PWM*  driver_{nullptr};
    BLDCMotor*       motor_{nullptr};
    MT6701*          sensor_{nullptr};
    
    // Haptic control
    float current_torque_{0.0f};

    // state
    TaskHandle_t     th_{nullptr};
    bool             running_{false};
    bool             initialized_{false};
};
