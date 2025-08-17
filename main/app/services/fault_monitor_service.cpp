#include "fault_monitor_service.h"
#include "constants.h"
#include "esp_log.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "driver/gpio.h"

static const char *TAG = "FaultMonitorService";

// Static member initialization
bool FaultMonitorService::running_ = false;
TaskHandle_t FaultMonitorService::taskHandle_ = nullptr;
bool FaultMonitorService::previousFaultState_ = false;

// GPIO polling configuration
static constexpr uint32_t POLL_INTERVAL_MS = 50;  // Poll every 50ms

// Start the fault monitoring service
esp_err_t FaultMonitorService::start() {
    if (running_) {
        ESP_LOGW(TAG, "Fault monitor service already running");
        return ESP_OK;
    }
    
    ESP_LOGI(TAG, "Starting fault monitor service for GPIO %d", MOTOR_FAULT_GPIO);
    
    // Ensure GPIO is configured as input (in case it wasn't configured elsewhere)
    gpio_config_t io_conf = {};
    io_conf.pin_bit_mask = (1ULL << MOTOR_FAULT_GPIO);
    io_conf.mode = GPIO_MODE_INPUT;
    io_conf.pull_up_en = GPIO_PULLUP_DISABLE;
    io_conf.pull_down_en = GPIO_PULLDOWN_DISABLE;
    io_conf.intr_type = GPIO_INTR_DISABLE;
    
    esp_err_t gpio_ret = gpio_config(&io_conf);
    if (gpio_ret != ESP_OK) {
        ESP_LOGE(TAG, "Failed to configure fault GPIO: %s", esp_err_to_name(gpio_ret));
        return gpio_ret;
    }
    
    ESP_LOGI(TAG, "GPIO %d configured as input", MOTOR_FAULT_GPIO);
    
    // Get initial fault state
    previousFaultState_ = gpio_get_level((gpio_num_t)MOTOR_FAULT_GPIO);
    
    // Log initial state
    ESP_LOGI(TAG, "FAULT_PIN %s", previousFaultState_ ? "HIGH" : "LOW");
    
    // Create fault monitoring task
    BaseType_t ret = xTaskCreatePinnedToCore(
        faultMonitorTask,
        "fault_monitor",
        4096,
        nullptr,
        5,  // Priority 5
        &taskHandle_,
        0   // Core 0
    );
    
    if (ret != pdPASS) {
        ESP_LOGE(TAG, "Failed to create fault monitor task");
        return ESP_ERR_NO_MEM;
    }
    
    running_ = true;
    ESP_LOGI(TAG, "Fault monitor service started");
    
    return ESP_OK;
}

// Stop the fault monitoring service
void FaultMonitorService::stop() {
    if (!running_) {
        return;
    }
    
    ESP_LOGI(TAG, "Stopping fault monitor service");
    
    // Stop the task
    if (taskHandle_) {
        vTaskDelete(taskHandle_);
        taskHandle_ = nullptr;
    }
    
    running_ = false;
    ESP_LOGI(TAG, "Fault monitor service stopped");
}

// Check if the service is running
bool FaultMonitorService::isRunning() {
    return running_;
}

// Fault monitoring task
void FaultMonitorService::faultMonitorTask(void* params) {
    ESP_LOGI(TAG, "Fault monitor task started on core %d", xPortGetCoreID());
    
    uint32_t poll_count = 0;
    
    while (running_) {
        // Read current GPIO state
        bool current_state = gpio_get_level((gpio_num_t)MOTOR_FAULT_GPIO);
        
        // Debug: log every 100 polls (every 5 seconds) to show task is running
        poll_count++;
        if (poll_count % 100 == 0) {
            ESP_LOGI(TAG, "DEBUG: Task running, poll count: %lu, GPIO %d = %s", 
                     poll_count, MOTOR_FAULT_GPIO, current_state ? "HIGH" : "LOW");
        }
        
        // Check if state has changed
        if (current_state != previousFaultState_) {
            // State changed - log the new state
            ESP_LOGI(TAG, "FAULT_PIN %s", current_state ? "HIGH" : "LOW");
            
            // Update previous state
            previousFaultState_ = current_state;
        }
        
        // Wait before next poll
        vTaskDelay(pdMS_TO_TICKS(POLL_INTERVAL_MS));
    }
    
    // Task cleanup
    ESP_LOGI(TAG, "Fault monitor task stopping");
    vTaskDelete(nullptr);
}
