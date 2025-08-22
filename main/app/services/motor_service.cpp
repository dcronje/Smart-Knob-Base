#include "motor_service.h"
#include <cmath>
#include "esp_timer.h"
#include "esp_log.h"

static const char* TAG = "MotorService";

void MotorService::setConfig(const Config& c) {
    cfg_ = c;
    // push global terms into engine
    auto hc = engine_.config();
    hc.friction        = cfg_.friction;
    hc.torque_limit    = cfg_.torque_limit;
    hc.start_offset_rad= cfg_.start_offset;
    engine_.set_config(hc);
}

void MotorService::setHaptics(const haptics::HapticConfig& hc) {
    auto merged = hc;
    merged.friction         = cfg_.friction;
    merged.torque_limit     = cfg_.torque_limit;
    merged.start_offset_rad = cfg_.start_offset;
    engine_.set_config(merged);
}

void MotorService::set24Clicks(float strength, float width_deg) {
    haptics::HapticConfig hc = engine_.config();
    hc.clicks.clear();
    const float period = 2.f * 3.14159265358979323846f / 24.f; // 15°
    const float width  = deg2rad(width_deg);
    hc.clicks.push_back({period, strength, width});
    setHaptics(hc);
    ESP_LOGI(TAG, "Configured 24-click detents: strength=%.2f width=%.2f°", strength, width_deg);
}

void MotorService::spawn_task(UBaseType_t prio, BaseType_t core) {
    xTaskCreatePinnedToCore(task_trampoline, "motor", 4096, this, prio, &th_, core);
    ESP_LOGI(TAG, "Started @ %d Hz on core %d", cfg_.loop_hz, (int)core);
}

esp_err_t MotorService::start(UBaseType_t task_prio, BaseType_t core) {
    if (running_) return ESP_ERR_INVALID_STATE;
    running_ = true;

    // Init/enable driver if not already done
    esp_err_t err = drv_.initialize(); if (err != ESP_OK) return err;
    err = drv_.enable();               if (err != ESP_OK) return err;

    setConfig(cfg_); // push global config to engine
    spawn_task(task_prio, core);
    return ESP_OK;
}

// NEW: init + enable + electrical-zero calibration + start
esp_err_t MotorService::calibrateAndStart(int pole_pairs,
                                          UBaseType_t task_prio,
                                          BaseType_t core,
                                          float hold_mag,
                                          int settle_ms) {
    if (running_) return ESP_ERR_INVALID_STATE;

    // 1) Bring up driver
    esp_err_t err = drv_.initialize(); if (err != ESP_OK) return err;
    err = drv_.enable();               if (err != ESP_OK) return err;

    // 2) Give the angle source a moment to settle
    vTaskDelay(pdMS_TO_TICKS(200));

    // 3) Calibration (uses driver’s electrical vector function)
    //    NOTE: you must have TMC6300::setElectricalVectorDeg(), setInvertElectrical(),
    //    and setElectricalOffsetDeg() implemented (we added these earlier).
    drv_.setInvertElectrical(false);
    drv_.setElectricalOffsetDeg(0);

    auto read_deg = get_angle_deg_ ? get_angle_deg_ : [](){ return 0.0f; };

    // Hold 0° elec
    drv_.setElectricalVectorDeg(0.0f, hold_mag);
    vTaskDelay(pdMS_TO_TICKS(settle_ms));
    float m0 = read_deg();

    // Hold +90° elec
    drv_.setElectricalVectorDeg(90.0f, hold_mag);
    vTaskDelay(pdMS_TO_TICKS(settle_ms));
    float m1 = read_deg();

    auto wrap_deg = [](float x){ while (x<=-180) x+=360; while (x>180) x-=360; return x; };

    float d_mech = wrap_deg(m1 - m0);
    float expect = 90.0f / (float)pole_pairs;

    bool invert = (fabsf(d_mech - expect) > fabsf(d_mech + expect));
    drv_.setInvertElectrical(invert);

    float sign = invert ? -1.0f : 1.0f;
    float off  = -sign * (float)pole_pairs * m0;
    while (off <    0.0f) off += 360.0f;
    while (off >= 360.0f) off -= 360.0f;
    drv_.setElectricalOffsetDeg(off);

    // Verify quickly
    drv_.setElectricalVectorDeg(0.0f, hold_mag);
    vTaskDelay(pdMS_TO_TICKS(settle_ms));
    float v0 = read_deg();
    drv_.setElectricalVectorDeg(90.0f, hold_mag);
    vTaskDelay(pdMS_TO_TICKS(settle_ms));
    float v1 = read_deg();

    ESP_LOGI("cal", "cal done: invert=%d offset=%.1f deg  check d_mech=%.2f (expect ~%.2f)",
             (int)invert, off, wrap_deg(v1 - v0), expect);

    // Idle the stage
    drv_.setElectricalVectorDeg(0.0f, 0.0f);

    // 4) Start control loop
    running_ = true;
    setConfig(cfg_);
    spawn_task(task_prio, core);
    return ESP_OK;
}

void MotorService::stop() {
    running_ = false;
    if (th_) {
        TaskHandle_t t = th_; th_ = nullptr;
        vTaskDelete(t);
    }
    drv_.setPhaseVoltage(0,0,0);
    drv_.disable();
    ESP_LOGI(TAG, "Stopped.");
}

void MotorService::task() {
    const int   hz = (cfg_.loop_hz > 0) ? cfg_.loop_hz : 4000;
    const float dt = 1.0f / (float)hz;
    const float alpha_v = 0.2f; // LPF for dirty derivative

    int64_t next_t = esp_timer_get_time();

    float prev_phi = 0.f;
    while (running_) {
        next_t += (int64_t)(dt * 1e6);

        // 1) Read ABS mechanical angle (degrees -> radians [0..2π))
        float abs_deg = get_angle_deg_ ? get_angle_deg_() : 0.f;
        float abs_rad = deg2rad(abs_deg);

        // 2) Unwrap to multi-turn for STOPs/SNAPs and virtual math
        float d = abs_rad - prev_abs_rad_;
        const float PI = 3.14159265358979323846f;
        if (d >  PI) turns_--;
        if (d < -PI) turns_++;
        prev_abs_rad_ = abs_rad;

        // Virtual angle with start offset
        float phi = abs_rad + (float)turns_ * 2.f * PI + engine_.config().start_offset_rad;

        // 3) Velocity (dirty derivative + LPF)
        float omega = (phi - prev_phi) / dt;
        prev_phi    = phi;
        omega_f_    = (1.f - alpha_v) * omega_f_ + alpha_v * omega;

        // 4) Haptics torque
        float T = engine_.compute(phi, omega_f_); // normalized [-limit..+limit]

        static int n=0; if ((++n % 2000) == 0) ESP_LOGI("motor","deg=%.1f T=%.3f", abs_deg, T);
        // 5) Apply torque with TMC6300
        // If torque is negative, flip electrical angle by 180° and use magnitude.
        float mech_deg = abs_deg;
        float mag = T;
        if (T < 0.f) {
            mech_deg += 180.0f;
            if (mech_deg >= 360.0f) mech_deg -= 360.0f;
            mag = -T;
        }
        // Clamp just in case
        if (mag > 1.f) mag = 1.f;
        if (mag < 0.f) mag = 0.f;

        drv_.setTorqueAtAngle(mag, mech_deg);

        // Try to re-enable after a cleared fault (SparkFun EN may be absent)
        if (!drv_.faultActive()) {
            drv_.enable();
        }

        // Wait until next tick
        int64_t now = esp_timer_get_time();
        int64_t us  = next_t - now;
        if (us > 0) vTaskDelay(pdMS_TO_TICKS(us / 1000));
        else        taskYIELD();
    }
}
