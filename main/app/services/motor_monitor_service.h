#pragma once

#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "freertos/queue.h"
#include "esp_err.h"
#include "esp_log.h"
#include "esp_timer.h"
#include "constants.h"
#include "onewire_bus.h"
#include "ds18b20.h"
#include "driver/gpio.h"
#include "temperature_types.h"
#include "service_interface.h"

// Temperature monitoring constants
#define MOTOR_TEMP_WARNING        40.0f   // °C - Start reducing torque
#define MOTOR_TEMP_CRITICAL       50.0f   // °C - Emergency shutdown
#define MOTOR_TEMP_COOLDOWN       35.0f   // °C - Re-enable after cooling
#define TEMP_CHECK_INTERVAL_MS    1000    // Check temperature every 1 second

struct TemperatureConfig {
    float warningTemp;                               // Warning temperature threshold (°C)
    float criticalTemp;                              // Critical temperature threshold (°C)
    bool autoShutdown;                               // Enable automatic shutdown on critical temp
};

class MotorMonitorService : public ServiceInterface {
public:
    struct Config {
        int check_interval_ms = TEMP_CHECK_INTERVAL_MS;
        float warning_threshold = MOTOR_TEMP_WARNING;
        float critical_threshold = MOTOR_TEMP_CRITICAL;
        float cooldown_threshold = MOTOR_TEMP_COOLDOWN;
    };

    // Construct with config
    MotorMonitorService(const Config& cfg)
    : cfg_(cfg) {}
    
    // Construct with default config
    MotorMonitorService()
    : MotorMonitorService(Config{}) {}

    // ---- Setup / control ----
    // ServiceInterface implementation
    esp_err_t initialize() override;
    esp_err_t startService() override;
    esp_err_t stopService() override;
    bool isReady() const override;
    const char* getServiceName() const override;
    
    // Legacy methods for backward compatibility
    esp_err_t start(UBaseType_t task_prio = 5, BaseType_t core = 1);
    void stop();
    
    // ---- Communication ----
    QueueHandle_t getTemperatureQueue() const { return temperature_queue_; }
    TemperatureStatus getCurrentStatus() const { return current_status_; }
    float getCurrentTemperature() const { return current_temperature_; }
    
    // ---- Event callbacks ----
    typedef void (*TemperatureChangeCallback)(float temperature, TemperatureStatus status);
    void setTemperatureChangeCallback(TemperatureChangeCallback callback);
    
    // ---- Configuration ----
    void setConfig(const Config& cfg);
    bool setTemperatureConfig(TemperatureConfig config);
    TemperatureConfig getCurrentTemperatureConfig() const;

private:
    static void task_trampoline(void* arg) { 
        reinterpret_cast<MotorMonitorService*>(arg)->task(); 
    }
    void task();
    
    esp_err_t initializeTemperatureSensor();
    float readTemperature();
    TemperatureStatus determineStatus(float temperature);
    void sendTemperatureUpdate(float temperature, TemperatureStatus status);
    bool readFaultPin();

private:
    Config cfg_{};
    
    // Task management
    TaskHandle_t th_{nullptr};
    bool running_{false};
    bool initialized_{false};
    
    // Temperature sensor
    onewire_bus_handle_t onewire_handle_{nullptr};
    ds18b20_device_handle_t ds18b20_handle_{nullptr};
    
    // Communication
    QueueHandle_t temperature_queue_{nullptr};
    
    // Current state
    float current_temperature_{25.0f};
    TemperatureStatus current_status_{TEMP_NORMAL};
    uint32_t last_check_{0};
    
    // Event callbacks
    TemperatureChangeCallback temperature_change_callback_{nullptr};
    
    // Status tracking
    bool was_critical_{false};  // Track if we were in critical state
    
    // Temperature Configuration
    float configWarningTemp_{MOTOR_TEMP_WARNING};          // Configured warning threshold
    float configCriticalTemp_{MOTOR_TEMP_CRITICAL};         // Configured critical threshold
    bool configAutoShutdown_{true};                         // Configured auto-shutdown setting
};
