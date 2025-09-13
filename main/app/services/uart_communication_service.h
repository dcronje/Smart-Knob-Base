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
#include "simplefoc_motor_service.h"

// Simple protocol message types
#define MSG_TYPE_HAPTICS_CONFIG 0x01
#define MSG_TYPE_LIGHTING_CONFIG 0x02
#define MSG_TYPE_TEMPERATURE_CONFIG 0x03
#define MSG_TYPE_SMARTKNOB_CONFIG 0x04
#define MSG_TYPE_REQUEST_HAPTICS_CONFIG 0x05
#define MSG_TYPE_REQUEST_LIGHTING_CONFIG 0x06
#define MSG_TYPE_REQUEST_TEMPERATURE_CONFIG 0x07
#define MSG_TYPE_REQUEST_SMARTKNOB_CONFIG 0x08
#define MSG_TYPE_REQUEST_STATE 0x09
#define MSG_TYPE_HAPTICS_CONFIGURED_EVENT 0x10
#define MSG_TYPE_LIGHTING_CONFIGURED_EVENT 0x11
#define MSG_TYPE_TEMPERATURE_CONFIGURED_EVENT 0x12
#define MSG_TYPE_ANGLE_CHANGE_EVENT 0x13
#define MSG_TYPE_DETENT_REACHED_EVENT 0x14
#define MSG_TYPE_SNAP_POINT_REACHED_EVENT 0x15
#define MSG_TYPE_END_STOP_REACHED_EVENT 0x16
#define MSG_TYPE_SYSTEM_STARTUP_EVENT 0x17
#define MSG_TYPE_MOTOR_CALIBRATION_EVENT 0x18
#define MSG_TYPE_SENSOR_TEST_EVENT 0x19
#define MSG_TYPE_TEMPERATURE_CHANGE_EVENT 0x1A
#define MSG_TYPE_TMC_STATUS_EVENT 0x1B

// Message priority levels (higher number = higher priority)
typedef enum {
    MSG_PRIORITY_LOW = 1,      // Angle change events (can be dropped)
    MSG_PRIORITY_MEDIUM = 2,    // Temperature changes, detent events
    MSG_PRIORITY_HIGH = 3,      // Config responses, calibration events
    MSG_PRIORITY_CRITICAL = 4   // System startup, error events
} MessagePriority;

// Simple protocol structures
typedef struct {
    char config_id[32];
    float angle;
    uint32_t detent_count;
    float strength;
    float first_end_stop;
    float second_end_stop;
} SimpleHapticsConfig;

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
    // Send outgoing messages using simple protocol
    esp_err_t sendSimpleEvent(uint8_t msgType, const void* data, size_t dataSize);
    
    // Send outgoing messages with priority-based flow control
    esp_err_t sendSimpleEventWithPriority(uint8_t msgType, const void* data, size_t dataSize);
    
    // Send current haptics config back to requester
    esp_err_t sendCurrentHapticsConfig();
    
    // Set callback functions for incoming messages
    void setHapticsConfigCallback(void (*callback)(const SimpleHapticsConfig&));
    void setLightingConfigCallback(void (*callback)(const void*)); // TODO: Define SimpleLightingConfig
    void setTemperatureConfigCallback(void (*callback)(const void*)); // TODO: Define SimpleTemperatureConfig
    void setHapticEventCallback(void (*callback)(const void*)); // TODO: Define SimpleHapticEvent
    void setLightEventCallback(void (*callback)(const void*)); // TODO: Define SimpleLightEvent
    
    // Set callback function to get current haptics config
    void setGetCurrentHapticsCallback(SimpleHapticsConfig (*callback)());
    
    // Helper function to convert Haptics to SimpleHapticsConfig
    SimpleHapticsConfig convertHapticsToSimple(const Haptics& haptics);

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
    void (*haptics_config_callback_)(const SimpleHapticsConfig&) = nullptr;
    void (*lighting_config_callback_)(const void*) = nullptr;
    void (*temperature_config_callback_)(const void*) = nullptr;
    void (*haptic_event_callback_)(const void*) = nullptr;
    void (*light_event_callback_)(const void*) = nullptr;
    
    // Callback to get current haptics config
    SimpleHapticsConfig (*get_current_haptics_callback_)() = nullptr;
    
    // Task function
    static void task_trampoline(void* arg);
    void task();
    
    // Message handling
    void processReceivedData(const uint8_t* data, size_t length);
    void processMessage(const uint8_t* data, size_t length);
    uint8_t calculateChecksum(const uint8_t* data, size_t length);
    esp_err_t sendMessage(const uint8_t* data, size_t length);
    
    // Priority-based message handling
    MessagePriority getMessagePriority(uint8_t msgType);
    bool shouldDropMessage(MessagePriority priority, size_t tx_buffer_size);
    esp_err_t sendMessageWithPriority(const uint8_t* data, size_t length, MessagePriority priority);
    
    // Simple protocol decoding
    SimpleHapticsConfig decodeHapticsConfigSimple(const uint8_t* data, size_t length);
    
};
