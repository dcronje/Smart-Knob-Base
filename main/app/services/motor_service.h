#pragma once
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "driver/gpio.h"
#include "esp_err.h"
#include "esp_log.h"
#include "app/libraries/tmc6300/tmc6300.h"

class MotorService {
public:
    struct Params {
        float    detent_width_deg  = 15.0f;
        float    snap_point        = 0.60f; // 0.5..0.95
        float    stiffness         = 0.50f; // 0..1
        float    torque_limit      = 0.60f; // 0..1
        uint32_t loop_period_ms    = 2;
        uint32_t soft_start_ms     = 350;   // during this, we only "tickle" the bridge
    };

    MotorService(TMC6300& driver, TMC6300::AngleFn get_angle_deg);
    MotorService(TMC6300& driver, TMC6300::AngleFn get_angle_deg, const Params& p);

    esp_err_t start(UBaseType_t task_prio, BaseType_t core);
    void      stop();

private:
    static void task_trampoline(void* arg);
    void        task();

private:
    TMC6300&              drv_;
    TMC6300::AngleFn      get_angle_deg_;
    Params                params_;

    TaskHandle_t          th_       = nullptr;
    bool                  running_  = false;
};
