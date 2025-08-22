#include <cmath>
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "esp_log.h"

#include "app/demos/light_ring_demo.h"
#include "app/services/angle_sensor_service.h"
#include "app/services/motor_service.h"
#include "app/libraries/tmc6300/tmc6300.h"
#include "constants.h"

static const char* TAG = "main";

void simpleFaultMonitorTask(void*);

static float angle_cb_degrees() {
    // AngleSensorService returns degrees [0..360)
    return getCurrentAngle();  // as in your existing main
}

extern "C" void app_main(void)
{
    ESP_LOGI(TAG, "Booting…");

    // Light ring GPIO
    if (initLightRingGPIO() == ESP_OK) {
        ESP_LOGI(TAG, "Light ring GPIO initialized");
    }

    // Fault monitor task (unchanged)
    xTaskCreatePinnedToCore(simpleFaultMonitorTask, "fault_monitor",
                            4096, nullptr, 5, nullptr, 0);

    // Start angle sensor service (MT6701 on SPI3)
    xTaskCreate(angleSensorServiceTask, "AngleSensorService",
                8192, nullptr, ANGLE_SENSOR_SERVICE_TASK_PRIORITY, nullptr);

    // Build TMC6300 driver (pins from constants.h)
    TMC6300::Pins pins{
        .a_high = (gpio_num_t)MOTOR_PHASE_A_HIGH_GPIO,
        .a_low  = (gpio_num_t)MOTOR_PHASE_A_LOW_GPIO,
        .b_high = (gpio_num_t)MOTOR_PHASE_B_HIGH_GPIO,
        .b_low  = (gpio_num_t)MOTOR_PHASE_B_LOW_GPIO,
        .c_high = (gpio_num_t)MOTOR_PHASE_C_HIGH_GPIO,
        .c_low  = (gpio_num_t)MOTOR_PHASE_C_LOW_GPIO,
        .en     = (gpio_num_t)MOTOR_ENABLE_GPIO,
        .fault  = (gpio_num_t)MOTOR_FAULT_GPIO,
        .has_en = false
    };
    static TMC6300 drv(pins, /*pwm*/20000);

    // ---- Motor service (haptics) ----
    MotorService::Config mc{};
    mc.loop_hz      = 4000;
    mc.friction     = 0.02f;
    mc.torque_limit = 0.25f;
    mc.start_offset = 0.0f;

    static MotorService motor(drv, &angle_cb_degrees, mc);
    // 24 evenly spaced clicks (15°); strength & width you can tweak live here
    motor.set24Clicks(/*strength*/0.65f, /*width_deg*/7.5f);

    ESP_ERROR_CHECK(motor.calibrateAndStart(/*prio*/8, /*core*/0));

    // Idle
    while (true) {
        vTaskDelay(pdMS_TO_TICKS(5000));
    }
}

// Same diagnostic task you already had
void simpleFaultMonitorTask(void* params) {
    ESP_LOGI(TAG, "Simple fault monitor task started on core %d", xPortGetCoreID());
    gpio_config_t io_conf = {};
    io_conf.pin_bit_mask = (1ULL << MOTOR_FAULT_GPIO);
    io_conf.mode = GPIO_MODE_INPUT;
    gpio_config(&io_conf);

    bool prev = gpio_get_level((gpio_num_t)MOTOR_FAULT_GPIO);
    for (uint32_t n=0;;++n) {
        bool cur = gpio_get_level((gpio_num_t)MOTOR_FAULT_GPIO);
        if ((n % 100) == 0) {
            ESP_LOGI(TAG, "FAULT=%s", cur ? "HIGH" : "LOW");
        }
        if (cur != prev) {
            ESP_LOGI(TAG, "FAULT changed: %s -> %s", prev ? "HIGH":"LOW", cur ? "HIGH":"LOW");
            prev = cur;
        }
        vTaskDelay(pdMS_TO_TICKS(50));
    }
}
