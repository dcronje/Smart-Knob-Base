#pragma once

#include "esp_err.h"
#include "esp_log.h"
#include "uart_communication_service.h"
#include "simplefoc_motor_service.h"
#include "temperature_monitor_service.h"
#include "temperature_types.h"
#include "service_interface.h"

class EventDispatcherService : public ServiceInterface {
public:
    EventDispatcherService(UartCommunicationService* uart_service,
                          SimpleFOCMotorService* motor_service,
                          TemperatureMonitorService* temp_service);
    
    // ServiceInterface implementation
    esp_err_t initialize() override;
    esp_err_t startService() override;
    esp_err_t stopService() override;
    bool isReady() const override;
    const char* getServiceName() const override;
    
    // Set up all event callbacks
    void setupCallbacks();

private:
    static constexpr const char* TAG = "EventDispatcher";
    
    UartCommunicationService* uart_service_;
    SimpleFOCMotorService* motor_service_;
    TemperatureMonitorService* temp_service_;
    
    // Motor event handlers
    static void onAngleChange(float angle, float global_angle, int32_t item_index, 
                             int32_t prev_item_index, int32_t rotation_direction, float angle_past_item);
    static void onDetentReached(float angle, float global_angle, int32_t item_index, 
                               int32_t prev_item_index, int32_t rotation_direction, float angle_past_item);
    static void onSnapPointReached(float angle, float global_angle, int32_t item_index, 
                                 int32_t prev_item_index, int32_t rotation_direction, float angle_past_item);
    static void onEndStopReached(float angle, float global_angle, int32_t item_index, 
                                int32_t prev_item_index, int32_t rotation_direction, float angle_past_item);
    
    // Temperature event handler
    static void onTemperatureChange(float temperature, TemperatureStatus status);
    
    // Helper methods
    static EventDispatcherService* getInstance();
    
public:
    // Motor calibration and sensor test event methods (public for motor service to call)
    static void sendMotorCalibrationEvent(uint32_t state, uint32_t progress, const char* error_message = nullptr);
    static void sendSensorTestEvent(uint32_t state, bool sensor_working, const char* error_message = nullptr);
    static EventDispatcherService* instance_;
};
