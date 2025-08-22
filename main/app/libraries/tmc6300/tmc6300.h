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
// Default: 14 poles -> 7 pole pairs
#define MOTOR_POLE_PAIRS 7
#endif

class TMC6300 {
public:
    struct Pins {
        gpio_num_t a_high;
        gpio_num_t a_low;
        gpio_num_t b_high;
        gpio_num_t b_low;
        gpio_num_t c_high;
        gpio_num_t c_low;
        gpio_num_t en;
        gpio_num_t fault;
        bool       has_en;
    };

    using AngleFn = float (*)(); // returns mechanical degrees [0..360)

    explicit TMC6300(const Pins& pins, int pwm_hz = 20000)
    : pins_(pins), pwm_hz_(pwm_hz) {}

    // Init GPIO + MCPWM
    esp_err_t initialize();

    // Enable power stage (and perform a short bootstrap kick)
    esp_err_t enable();
    void      disable();

    // Fault pin (true = fault active)
    bool      faultActive() const;

    // ---- Commutation helpers ----
    // Set a raw phase duty (0..1). High-sides are PWM'd; low-sides are off.
    void setPhaseVoltage(float dutyA, float dutyB, float dutyC);

    // Sinusoidal commutation at a mechanical angle (deg), with normalized torque magnitude (0..1).
    // If you want negative torque, pass negative value; we'll flip electrical angle by 180°.
    void setTorqueAtAngle(float torque_norm, float mech_deg);

    void setElectricalVectorDeg(float elec_deg, float mag);  // hold a stator vector at elec angle
    void setInvertElectrical(bool inv) { invert_elec_ = inv; }
    void setElectricalOffsetDeg(float off) { elec_offset_deg_ = off; }

private:
    bool  invert_elec_ = false;

    esp_err_t initGPIO();
    esp_err_t initMCPWM();

    // quick helpers
    static inline int idx_max3(float a, float b, float c) { return (a>=b && a>=c)?0 : (b>=c?1:2); }
    static inline int idx_min3(float a, float b, float c) { return (a<=b && a<=c)?0 : (b<=c?1:2); }

    inline void HS(int a, int b, int c); // set high side PWM enables (1=on with current cmp, 0=off)
    inline void LS(int a, int b, int c); // set low sides (1=ON, 0=OFF)


private:
    Pins pins_;
    int  pwm_hz_;

    // MCPWM v2 handles (one timer + three operators/generators)
    mcpwm_timer_handle_t     timer_  = nullptr;
    mcpwm_oper_handle_t      op_[3]  = {nullptr, nullptr, nullptr};
    mcpwm_gen_handle_t       genH_[3]= {nullptr, nullptr, nullptr};
    mcpwm_cmpr_handle_t      cmp_[3] = {nullptr, nullptr, nullptr};

    uint32_t                 resolution_hz_ = 10'000'000; // 10 MHz
    uint32_t                 period_ticks_  = 0;

    float                    elec_offset_deg_ = 0.0f;

    bool                     initialized_   = false;
    bool                     enabled_       = false;
};
