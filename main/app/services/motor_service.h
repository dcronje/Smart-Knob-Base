#pragma once
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "esp_err.h"
#include "esp_log.h"

// Your libs
#include "app/libraries/tmc6300/tmc6300.h"
#include "app/libraries/haptics_engine/haptics_engine.hpp"

// Service that runs the high-rate control loop and applies torque using TMC6300.
// Angle source is injected as a callback that returns ABS mechanical angle in degrees [0..360).
class MotorService {
public:
    using AngleFn = TMC6300::AngleFn; // float (*)() -> degrees

    struct Config {
        int   loop_hz      = 4000;   // control rate
        float friction     = 0.02f;  // Coulomb friction (normalized)
        float torque_limit = 0.90f;  // clamp on total torque
        float start_offset = 0.0f;   // virtual origin [rad]
    };

    // Construct with driver + angle callback
    MotorService(TMC6300& driver, AngleFn get_angle_deg)
    : drv_(driver), get_angle_deg_(get_angle_deg) {}

    // Optional convenience ctor with config
    MotorService(TMC6300& driver, AngleFn get_angle_deg, const Config& c)
    : drv_(driver), get_angle_deg_(get_angle_deg), cfg_(c) {}

    // ---- Setup / control ----
    void setConfig(const Config& c);
    void setHaptics(const haptics::HapticConfig& hc);

    // Convenience: 24 click detents (15°) with adjustable strength & width (deg)
    void set24Clicks(float strength = 0.65f, float width_deg = 7.5f);

    esp_err_t start(UBaseType_t task_prio = 8, BaseType_t core = 0);
    void      stop();

    // NEW: one-shot calibration + start (does init+enable, calibrates, then spawns loop)
    esp_err_t calibrateAndStart(int pole_pairs,
        UBaseType_t task_prio = 8,
        BaseType_t  core      = 0,
        float       hold_mag  = 0.25f,
        int         settle_ms = 300);


private:
    static void task_trampoline(void* arg) { reinterpret_cast<MotorService*>(arg)->task(); }
    void task();

    // helpers
    static inline float deg2rad(float d) { return d * 3.14159265358979323846f / 180.0f; }
    static inline float rad2deg(float r) { return r * 180.0f / 3.14159265358979323846f; }
    static inline float wrap_pi(float x) {
        const float PI = 3.14159265358979323846f;
        while (x <= -PI) x += 2.f*PI;
        while (x >   PI) x -= 2.f*PI;
        return x;
    }
    void spawn_task(UBaseType_t prio, BaseType_t core);

private:
    TMC6300&         drv_;
    AngleFn          get_angle_deg_{nullptr};
    Config           cfg_{};
    haptics::Engine  engine_{};

    // state
    TaskHandle_t     th_{nullptr};
    bool             running_{false};
    float            prev_abs_rad_{0.f};
    int              turns_{0};
    float            omega_f_{0.f};
};
