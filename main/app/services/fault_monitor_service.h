#pragma once

#include "esp_err.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "driver/gpio.h"

// Fault monitor service class
class FaultMonitorService {
public:
    // Initialize and start the fault monitoring service
    static esp_err_t start();
    
    // Stop the fault monitoring service
    static void stop();
    
    // Check if the service is running
    static bool isRunning();

private:
    // Fault monitoring task
    static void faultMonitorTask(void* params);
    
    // Static instance variables
    static bool running_;
    static TaskHandle_t taskHandle_;
    static bool previousFaultState_;
    
    // GPIO polling configuration
    static constexpr uint32_t POLL_INTERVAL_MS = 50;  // Poll every 50ms
};
