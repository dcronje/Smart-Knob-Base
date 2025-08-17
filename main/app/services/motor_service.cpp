#include "motor_service.h"
#include <algorithm>
#include <cmath>
#include "constants.h"

static const char* TAG = "MotorService";

MotorService::MotorService(TMC6300& driver, TMC6300::AngleFn get_angle_deg)
: drv_(driver), get_angle_deg_(get_angle_deg) {}

MotorService::MotorService(TMC6300& driver, TMC6300::AngleFn get_angle_deg, const Params& p)
: drv_(driver), get_angle_deg_(get_angle_deg), params_(p) {}

esp_err_t MotorService::start(UBaseType_t task_prio, BaseType_t core) {
    if (running_) return ESP_ERR_INVALID_STATE;
    running_ = true;
    BaseType_t ok = xTaskCreatePinnedToCore(
        &MotorService::task_trampoline, "MotorService",
        4096, this, task_prio, &th_, core);
    return ok == pdPASS ? ESP_OK : ESP_ERR_NO_MEM;
}

void MotorService::stop() {
    if (!running_) return;
    running_ = false;
    if (th_) { vTaskDelete(th_); th_ = nullptr; }
}

void MotorService::task_trampoline(void* arg) {
    static_cast<MotorService*>(arg)->task();
}

void MotorService::task() {
    ESP_LOGI(TAG, "Starting on core %d", xPortGetCoreID());

    ESP_ERROR_CHECK(drv_.initialize());
    ESP_ERROR_CHECK(drv_.enable());

    drv_.sixStepKick();

    // Sanity buzz
    drv_.buzzTest(120);

    // Soft-start: just bootstrap tickling for a short while, to avoid FAULT storms at power-up
    TickType_t soft_until = xTaskGetTickCount() + pdMS_TO_TICKS(params_.soft_start_ms);

    // detent/spring parameters
    float detent_w = params_.detent_width_deg;
    float center   = get_angle_deg_ ? get_angle_deg_() : 0.0f;
    float snap     = std::min(0.95f, std::max(0.5f, params_.snap_point));
    float k        = std::clamp(params_.stiffness, 0.0f, 1.0f);
    float tmax     = std::clamp(params_.torque_limit, 0.0f, 1.0f);
    TickType_t dt  = pdMS_TO_TICKS(params_.loop_period_ms);

    ESP_LOGI(TAG, "Detents: width=%.1f°, snap=%.2f, K=%.2f, Tlim=%.2f",
             detent_w, snap, k, tmax);

    while (running_) {
        if (dt == 0) {
            dt = 1;
        }
        float angle = get_angle_deg_ ? get_angle_deg_() : 0.0f;

        // nearest center index
        float idx = std::round((angle - center) / detent_w);
        float desired_center = center + idx * detent_w;

        // hysteresis snap
        float err_to_center = angle - desired_center;
        float thresh = detent_w * snap;
        if (err_to_center >  thresh) desired_center += detent_w;
        if (err_to_center < -thresh) desired_center -= detent_w;
        center = desired_center;

        // spring torque (normalized by width)
        float err   = angle - center;
        float tq    = -k * (err / detent_w);
        tq = std::clamp(tq, -tmax, tmax);

        // "Scott style" drive: unipolar on highs, use |torque|
        float tq_mag = fabsf(tq);

        esp_err_t e = drv_.setTorqueAtAngle(tq_mag, angle);
        if (e != ESP_OK) {
            // Driver reported FAULT or not ready; back off a bit and try to re-enable
            drv_.setPhaseVoltage(0,0,0);
            vTaskDelay(pdMS_TO_TICKS(20));

            // If FAULT is gone, re-enable (SparkFun doesn't expose EN; enable() still runs wake kick)
            if (!drv_.faultActive()) {
                drv_.enable();
            }
        }

        vTaskDelay(dt); // feed WDT
    }

    drv_.setPhaseVoltage(0,0,0);
    drv_.disable();
    ESP_LOGI(TAG, "Stopped");
}
