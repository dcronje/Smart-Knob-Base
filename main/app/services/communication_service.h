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
#include <optional>

// Simple protocol message types
#define MSG_TYPE_HAPTICS_CONFIG 0x01
#define MSG_TYPE_LIGHTING_CONFIG 0x02
#define MSG_TYPE_TEMPERATURE_CONFIG 0x03
#define MSG_TYPE_MOTOR_CONFIG 0x04
#define MSG_TYPE_REQUEST_HAPTICS_CONFIG 0x05
#define MSG_TYPE_REQUEST_LIGHTING_CONFIG 0x06
#define MSG_TYPE_REQUEST_TEMPERATURE_CONFIG 0x07
#define MSG_TYPE_REQUEST_MOTOR_CONFIG 0x08
#define MSG_TYPE_REQUEST_STATE 0x09
#define MSG_TYPE_HAPTICS_CONFIGURED_EVENT 0x10
#define MSG_TYPE_HAPTICS_CONFIG_SUCCESS 0x1C
#define MSG_TYPE_HAPTICS_CONFIG_FAILED 0x1D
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

// System messaging (boot/handshake/service control)
#define MSG_TYPE_READY_BEACON           0x20
#define MSG_TYPE_READY_ACK              0x21
#define MSG_TYPE_SERVICE_STATE_CHANGE   0x22
#define MSG_TYPE_HEARTBEAT              0x23
#define MSG_TYPE_START_SERVICE_GROUP    0x24
#define MSG_TYPE_STOP_SERVICE_GROUP     0x25
#define MSG_TYPE_GET_SYSTEM_STATE_REQ   0x26
#define MSG_TYPE_GET_SYSTEM_STATE_RES   0x27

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
    bool snap_detents;
    float strength;
    float first_end_stop;
    float second_end_stop;
    uint32_t global_angle_revolutions_offset;
} SimpleHapticsConfig;

typedef struct {
    bool enabled;
    float max_torque;
    float velocity_limit;
    bool calibration_status;
    float pid_p;
    float pid_i;
    float pid_d;
    float pid_output_ramp;
    float pid_limit;
} SimpleMotorConfig;

typedef struct {
    float warning_temp;
    float critical_temp;
    bool auto_shutdown;
} SimpleTemperatureConfig;

typedef struct {
    int mode;
    int red;
    int green;
    int blue;
    int brightness;
    int animation_speed;
} SimpleLightingConfig;

typedef struct {
    int event_type;     // Event type (0=tick, 1=double tick, 2=long press, etc.)
    float intensity;    // Event intensity (0.0-1.0)
} SimpleHapticEvent;

typedef struct {
    int event_type;     // Event type (0=flash, 1=double flash, 2=long flash, etc.)
    float intensity;    // Event intensity (0.0-1.0)
} SimpleLightEvent;

// Message framing constants
#define UART_START_BYTE 0xAA
#define UART_END_BYTE 0x55
#define UART_MAX_PAYLOAD_SIZE 512
#define UART_MAX_MESSAGE_SIZE (UART_MAX_PAYLOAD_SIZE + 7) // +7 for framing: START(1) + TYPE(1) + LEN(2) + CHECKSUM(1) + END(1) + margin(1)

class CommunicationService : public ServiceInterface {
public:
    CommunicationService();
    ~CommunicationService();
    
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
    
    // Send haptics config success/failure response
    esp_err_t sendHapticsConfigSuccess(const char* configId);
    esp_err_t sendHapticsConfigFailed(const char* configId, const char* errorMessage);
    
    // Set callback functions for incoming messages
    void setHapticsConfigCallback(void (*callback)(const SimpleHapticsConfig&));
    void setMotorConfigCallback(void (*callback)(const SimpleMotorConfig&));
    void setTemperatureConfigCallback(void (*callback)(const SimpleTemperatureConfig&));
    void setLightingConfigCallback(void (*callback)(const SimpleLightingConfig&));
    void setHapticEventCallback(void (*callback)(const void*)); // TODO: Define SimpleHapticEvent
    void setLightEventCallback(void (*callback)(const void*)); // TODO: Define SimpleLightEvent

    // Deprecated shorthands removed to decouple from services
    
    // Set callback functions to get current configs
    void setGetCurrentHapticsCallback(SimpleHapticsConfig (*callback)());
    void setGetCurrentMotorCallback(SimpleMotorConfig (*callback)());
    void setGetCurrentTemperatureCallback(SimpleTemperatureConfig (*callback)());
    void setGetCurrentLightingCallback(SimpleLightingConfig (*callback)());
    
    // Helper function to convert Haptics to SimpleHapticsConfig
    SimpleHapticsConfig convertHapticsToSimple(const class Haptics& haptics);

    // Send current configs for simple protocol responses
    esp_err_t sendCurrentMotorConfig();
    esp_err_t sendCurrentTemperatureConfig();
    esp_err_t sendCurrentLightingConfig();

private:
    static constexpr const char* TAG = "UartComm";
    
    // UART configuration
    static constexpr uart_port_t UART_NUM = UART_NUM_1;
    // Note: UART pins are defined in BOARD_PINS (uart_tx, uart_rx) and set via uart_set_pin()
    static constexpr int UART_BAUD_RATE = 460800;  // Increased from 115200 for lower latency
    static constexpr int UART_BUFFER_SIZE = 1024;
    static constexpr int UART_TX_BUFFER_SIZE = 512;  // Separate TX buffer size for flow control
    
    // Task management
    TaskHandle_t task_handle_;
    bool running_;
    bool initialized_;
    bool ready_acknowledged_ = false;
    uint32_t last_ready_beacon_ms_ = 0;
    uint32_t boot_id_ = 0;
    
    // Message parsing
    uint8_t rx_buffer_[UART_BUFFER_SIZE];
    uint8_t message_buffer_[UART_MAX_MESSAGE_SIZE];
    size_t message_buffer_pos_;
    bool in_message_;
    
    // Callback functions
    void (*haptics_config_callback_)(const SimpleHapticsConfig&) = nullptr;
    void (*motor_config_callback_)(const SimpleMotorConfig&) = nullptr;
    void (*temperature_config_callback_)(const SimpleTemperatureConfig&) = nullptr;
    void (*lighting_config_callback_)(const SimpleLightingConfig&) = nullptr;
    void (*haptic_event_callback_)(const void*) = nullptr;
    void (*light_event_callback_)(const void*) = nullptr;
    
    // Callbacks to get current configs
    SimpleHapticsConfig (*get_current_haptics_callback_)() = nullptr;
    SimpleMotorConfig (*get_current_motor_callback_)() = nullptr;
    SimpleTemperatureConfig (*get_current_temperature_callback_)() = nullptr;
    SimpleLightingConfig (*get_current_lighting_callback_)() = nullptr;
    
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
    // No direct references to services; decoupled via callback functions
    SimpleHapticsConfig decodeHapticsConfigSimple(const uint8_t* data, size_t length);
    SimpleMotorConfig decodeMotorConfigSimple(const uint8_t* data, size_t length);
    SimpleTemperatureConfig decodeTemperatureConfigSimple(const uint8_t* data, size_t length);
    SimpleLightingConfig decodeLightingConfigSimple(const uint8_t* data, size_t length);
    
};
