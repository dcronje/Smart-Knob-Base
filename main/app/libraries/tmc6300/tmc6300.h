#pragma once

#include <cmath>
#include "esp_err.h"
#include "esp_log.h"
#include "driver/gpio.h"
#include "driver/mcpwm_prelude.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "constants.h"

#ifndef MOTOR_POLE_PAIRS
// Scott's gimbal motor is 14 poles => 7 pole pairs
#define MOTOR_POLE_PAIRS 7
#endif

class TMC6300 {
public:
    // PWM only on high-sides (as Scott does in firmware), low-sides are plain GPIO
    struct Pins {
        gpio_num_t a_high, a_low;
        gpio_num_t b_high, b_low;
        gpio_num_t c_high, c_low;
        gpio_num_t en;     // optional (SparkFun board often doesn't expose this)
        gpio_num_t fault;  // DIAG/FAULT, active low (open-drain)
        bool       has_en;
    };

    using AngleFn = float (*)(); // returns mechanical angle in degrees [0..360)

    explicit TMC6300(const Pins& pins, int pwm_hz = 20000)
    : pins_(pins), pwm_hz_(pwm_hz) {}

    esp_err_t initialize();     // MCPWM + GPIO
    esp_err_t enable();         // enable + bootstrap "wake"
    void      disable();

    bool      faultActive() const;  // true if FAULT pin reads low
    bool      ready() const { return initialized_ && enabled_; }

    // "Scott style" helper: compute unipolar UVW from torque+angle and update PWM
    esp_err_t setTorqueAtAngle(float torque /*0..1*/, float mech_angle_deg);
    void      setPhaseVoltage(float ua, float ub, float uc); // 0..1 duty for A/B/C high-sides

    void      buzzTest(uint16_t ms = 150);
    void      phaseBuzzSelfTest();
    void      sixStepKick(uint16_t ms_per_step = 200);
    void      calibrate(AngleFn get_angle = nullptr) { (void)get_angle; /* placeholder */ }

private:
    esp_err_t initGPIO();
    esp_err_t initMCPWM();
    void      wakeBootstrapKick_(uint16_t ms_each_phase = 10);

    inline uint32_t dutyToTicks(float duty) const {
        if (duty <= 0) return 0;
        if (duty >= 1) return period_ticks_;
        return static_cast<uint32_t>(duty * period_ticks_);
    }

private:
    Pins pins_;
    int  pwm_hz_;

    // MCPWM v2 handles
    mcpwm_timer_handle_t     timer_  = nullptr;
    mcpwm_oper_handle_t      op_[3]  = {nullptr, nullptr, nullptr};
    mcpwm_gen_handle_t       genH_[3]= {nullptr, nullptr, nullptr};
    mcpwm_cmpr_handle_t      cmp_[3] = {nullptr, nullptr, nullptr};

    uint32_t                 resolution_hz_ = 10'000'000; // 10 MHz
    uint32_t                 period_ticks_  = 0;

    bool                     initialized_   = false;
    bool                     enabled_       = false;
};
