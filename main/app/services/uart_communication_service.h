#pragma once

#include <stdint.h>
#include <stdbool.h>
#include <string.h>
#include "freertos/FreeRTOS.h"
#include "freertos/queue.h"
#include "freertos/task.h"
#include "esp_log.h"
#include "driver/uart.h"
#include "driver/gpio.h"
#include "service_interface.h"

// Include generated nanopb code
#include "proto_gen/smartknob.pb.h"
#include "pb_encode.h"
#include "pb_decode.h"

// Message framing constants
#define UART_START_BYTE 0xAA
#define UART_END_BYTE 0x55
#define UART_MAX_PAYLOAD_SIZE 512
#define UART_MAX_MESSAGE_SIZE (UART_MAX_PAYLOAD_SIZE + 6) // +6 for framing

class UartCommunicationService : public ServiceInterface {
public:
    UartCommunicationService();
    ~UartCommunicationService();
    
    // ServiceInterface implementation
    esp_err_t initialize() override;
    esp_err_t startService() override;
    esp_err_t stopService() override;
    bool isReady() const override;
    const char* getServiceName() const override;
    
    // Legacy methods for backward compatibility
    esp_err_t start(UBaseType_t task_prio = 5, BaseType_t core = 1);
    void stop();
    
    // Send outgoing messages using nanopb
    esp_err_t sendAngleChangeEvent(const PB_AngleChangeEvent& event);
    esp_err_t sendDetentReachedEvent(const PB_DetentReachedEvent& event);
    esp_err_t sendSnapPointReachedEvent(const PB_SnapPointReachedEvent& event);
    esp_err_t sendEndStopReachedEvent(const PB_EndStopReachedEvent& event);
    esp_err_t sendSystemStartupEvent(const PB_SystemStartupEvent& event);
    esp_err_t sendMotorCalibrationEvent(const PB_MotorCalibrationEvent& event);
    esp_err_t sendSensorTestEvent(const PB_SensorTestEvent& event);
    esp_err_t sendTemperatureChangeEvent(const PB_TemperatureChangeEvent& event);
    esp_err_t sendTMCStatusEvent(const PB_TMCStatusEvent& event);
    
    // Set callback functions for incoming messages
    void setHapticsConfigCallback(void (*callback)(const PB_HapticsConfig&));
    void setLightingConfigCallback(void (*callback)(const PB_LightingConfig&));
    void setTemperatureConfigCallback(void (*callback)(const PB_TemperatureConfig&));
    void setHapticEventCallback(void (*callback)(const PB_HapticEvent&));
    void setLightEventCallback(void (*callback)(const PB_LightEvent&));

private:
    static constexpr const char* TAG = "UartComm";
    
    // UART configuration
    static constexpr uart_port_t UART_NUM = UART_NUM_1;
    static constexpr int UART_TX_PIN = 15;  // UART1 TX (GPIO15)
    static constexpr int UART_RX_PIN = 16;  // UART1 RX (GPIO16)
    static constexpr int UART_BAUD_RATE = 115200;
    static constexpr int UART_BUFFER_SIZE = 1024;
    
    // Task management
    TaskHandle_t task_handle_;
    bool running_;
    bool initialized_;
    
    // Message parsing
    uint8_t rx_buffer_[UART_BUFFER_SIZE];
    uint8_t message_buffer_[UART_MAX_MESSAGE_SIZE];
    size_t message_buffer_pos_;
    bool in_message_;
    
    // Callback functions
    void (*haptics_config_callback_)(const PB_HapticsConfig&) = nullptr;
    void (*lighting_config_callback_)(const PB_LightingConfig&) = nullptr;
    void (*temperature_config_callback_)(const PB_TemperatureConfig&) = nullptr;
    void (*haptic_event_callback_)(const PB_HapticEvent&) = nullptr;
    void (*light_event_callback_)(const PB_LightEvent&) = nullptr;
    
    // Task function
    static void task_trampoline(void* arg);
    void task();
    
    // Message handling
    void processReceivedData(const uint8_t* data, size_t length);
    void processMessage(const uint8_t* data, size_t length);
    uint8_t calculateChecksum(const uint8_t* data, size_t length);
    esp_err_t sendMessage(const uint8_t* data, size_t length);
    
    // nanopb encoding/decoding helpers
    template<typename T>
    esp_err_t encodeAndSendMessage(const T& message, pb_size_t payload_type);
    
    // Message construction helpers
    PB_FromSmartKnob createFromSmartKnobMessage(pb_size_t payload_type, const void* payload);
};
