#include <vector>
#include <cstdio>
#include "esp_log.h"
#include "esp_timer.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "driver/gpio.h"

#include "app/demos/light_ring_demo.h"           // your existing
#include "app/services/angle_sensor_service.h"   // your existing MT6701 service
#include "app/services/motor_service.h"
#include "app/libraries/tmc6300/tmc6300.h"
#include "constants.h"

static const char* TAG = "main";

// Simple fault monitor task
void simpleFaultMonitorTask(void* params) {
    ESP_LOGI(TAG, "Simple fault monitor task started on core %d", xPortGetCoreID());
    
    // Configure GPIO as input
    gpio_config_t io_conf = {};
    io_conf.pin_bit_mask = (1ULL << MOTOR_FAULT_GPIO);
    io_conf.mode = GPIO_MODE_INPUT;
    io_conf.pull_up_en = GPIO_PULLUP_DISABLE;
    io_conf.pull_down_en = GPIO_PULLDOWN_DISABLE;
    
    esp_err_t ret = gpio_config(&io_conf);
    if (ret != ESP_OK) {
        ESP_LOGE(TAG, "Failed to configure GPIO %d: %s", MOTOR_FAULT_GPIO, esp_err_to_name(ret));
        vTaskDelete(nullptr);
        return;
    }
    
    ESP_LOGI(TAG, "GPIO %d configured as input", MOTOR_FAULT_GPIO);
    
    // Get initial state
    bool previous_state = gpio_get_level((gpio_num_t)MOTOR_FAULT_GPIO);
    ESP_LOGI(TAG, "Initial GPIO %d state: %s", MOTOR_FAULT_GPIO, previous_state ? "HIGH" : "LOW");
    
    uint32_t poll_count = 0;
    
    while (true) {
        // Read current state
        bool current_state = gpio_get_level((gpio_num_t)MOTOR_FAULT_GPIO);
        
        // Log every 100 polls (every 5 seconds)
        poll_count++;
        if (poll_count % 100 == 0) {
            ESP_LOGI(TAG, "Poll %lu: GPIO %d = %s", poll_count, MOTOR_FAULT_GPIO, current_state ? "HIGH" : "LOW");
        }
        
        // Check for state change
        if (current_state != previous_state) {
            ESP_LOGI(TAG, "GPIO %d CHANGED: %s -> %s", MOTOR_FAULT_GPIO, 
                     previous_state ? "HIGH" : "LOW", 
                     current_state ? "HIGH" : "LOW");
            previous_state = current_state;
        }
        
        // Wait 50ms
        vTaskDelay(pdMS_TO_TICKS(50));
    }
}

// angle callback (degrees)
static float angle_cb_degrees() {
    return getCurrentAngle();
}

extern "C" void app_main(void)
{
    ESP_LOGI(TAG, "Booting…");

    // Light ring GPIO (unchanged)
    if (initLightRingGPIO() == ESP_OK) {
        ESP_LOGI(TAG, "Light ring GPIO initialized");
    }

    // Create simple fault monitor task
    BaseType_t ret = xTaskCreatePinnedToCore(
        simpleFaultMonitorTask,
        "fault_monitor",
        4096,
        nullptr,
        5,  // Priority 5
        nullptr,
        0   // Core 0
    );
    
    if (ret != pdPASS) {
        ESP_LOGE(TAG, "Failed to create fault monitor task: %d", ret);
    } else {
        ESP_LOGI(TAG, "Simple fault monitor task created successfully");
    }

    // Angle sensor task
    xTaskCreate(
        angleSensorServiceTask,
        "AngleSensorService",
        8192,
        nullptr,
        ANGLE_SENSOR_SERVICE_TASK_PRIORITY,
        nullptr
    );

    // Build the TMC6300 driver instance
    TMC6300::Pins pins{
        .a_high = (gpio_num_t)MOTOR_PHASE_A_HIGH_GPIO,
        .a_low  = (gpio_num_t)MOTOR_PHASE_A_LOW_GPIO,
        .b_high = (gpio_num_t)MOTOR_PHASE_B_HIGH_GPIO,
        .b_low  = (gpio_num_t)MOTOR_PHASE_B_LOW_GPIO,
        .c_high = (gpio_num_t)MOTOR_PHASE_C_HIGH_GPIO,
        .c_low  = (gpio_num_t)MOTOR_PHASE_C_LOW_GPIO,
        .en     = (gpio_num_t)MOTOR_ENABLE_GPIO,   // SparkFun may not expose this
        .fault  = (gpio_num_t)MOTOR_FAULT_GPIO,
        .has_en = false                            // set true only if EN is actually wired
    };
    static TMC6300 drv(pins, /*pwm*/20000);

    // Motor service with Scott-style detents
    MotorService::Params p;
    p.detent_width_deg = 15.0f;
    p.snap_point       = 0.60f;
    p.stiffness        = 0.50f;
    p.torque_limit     = 0.60f;
    p.loop_period_ms   = 2;
    p.soft_start_ms    = 350;

    static MotorService motor(drv, &angle_cb_degrees, p);
    motor.start(/*prio*/5, /*core*/0);

    // Idle forever
    while (true) { 
        ESP_LOGI(TAG, "Main loop running...");
        vTaskDelay(pdMS_TO_TICKS(5000)); 
    }
}
