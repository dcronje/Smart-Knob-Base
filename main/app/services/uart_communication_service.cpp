#include "uart_communication_service.h"
#include "esp_log.h"
#include "esp_err.h"
#include <cstring>

UartCommunicationService::UartCommunicationService() 
    : task_handle_(nullptr), running_(false), initialized_(false), message_buffer_pos_(0), in_message_(false) {
}

UartCommunicationService::~UartCommunicationService() {
    stop();
}

esp_err_t UartCommunicationService::initialize() {
    ESP_LOGI(TAG, "Initializing UART communication service");
    
    // Configure UART parameters with noise filtering
    uart_config_t uart_config = {};
    uart_config.baud_rate = UART_BAUD_RATE;
    uart_config.data_bits = UART_DATA_8_BITS;
    uart_config.parity = UART_PARITY_DISABLE;
    uart_config.stop_bits = UART_STOP_BITS_1;
    uart_config.flow_ctrl = UART_HW_FLOWCTRL_DISABLE;
    uart_config.source_clk = UART_SCLK_DEFAULT;
    uart_config.rx_flow_ctrl_thresh = 0;
    uart_config.flags = {};
    
    // Install UART driver
    esp_err_t ret = uart_driver_install(UART_NUM, UART_BUFFER_SIZE * 2, 0, 0, NULL, 0);
    if (ret != ESP_OK) {
        ESP_LOGE(TAG, "Failed to install UART driver: %s", esp_err_to_name(ret));
        return ret;
    }
    
    // Configure UART parameters
    ret = uart_param_config(UART_NUM, &uart_config);
    if (ret != ESP_OK) {
        ESP_LOGE(TAG, "Failed to configure UART parameters: %s", esp_err_to_name(ret));
        uart_driver_delete(UART_NUM);
        return ret;
    }
    
    // Set UART pins
    ret = uart_set_pin(UART_NUM, UART_TX_PIN, UART_RX_PIN, UART_PIN_NO_CHANGE, UART_PIN_NO_CHANGE);
    if (ret != ESP_OK) {
        ESP_LOGE(TAG, "Failed to set UART pins: %s", esp_err_to_name(ret));
        uart_driver_delete(UART_NUM);
        return ret;
    }
    
    initialized_ = true;
    ESP_LOGI(TAG, "UART communication service initialized successfully");
    ESP_LOGI(TAG, "UART config: baud=%d, data_bits=%d, stop_bits=%d, parity=%d", 
             UART_BAUD_RATE, UART_DATA_8_BITS, UART_STOP_BITS_1, UART_PARITY_DISABLE);
    ESP_LOGI(TAG, "UART pins: TX=%d, RX=%d", UART_TX_PIN, UART_RX_PIN);
    return ESP_OK;
}

esp_err_t UartCommunicationService::startService() {
    return start(5, 1);  // Default priority 5, core 1
}

esp_err_t UartCommunicationService::stopService() {
    stop();
    return ESP_OK;
}

bool UartCommunicationService::isReady() const {
    return initialized_ && running_;
}

const char* UartCommunicationService::getServiceName() const {
    return "UartCommunication";
}

esp_err_t UartCommunicationService::start(UBaseType_t task_prio, BaseType_t core) {
    if (running_) {
        ESP_LOGW(TAG, "UART communication service already running");
        return ESP_OK;
    }
    
    running_ = true;
    
    // Create task
    BaseType_t ret = xTaskCreatePinnedToCore(
        task_trampoline,
        "uart_comm_task",
        4096,
        this,
        task_prio,
        &task_handle_,
        core
    );
    
    if (ret != pdPASS) {
        ESP_LOGE(TAG, "Failed to create UART communication task");
        running_ = false;
        return ESP_FAIL;
    }
    
    ESP_LOGI(TAG, "UART communication service started");
    return ESP_OK;
}

void UartCommunicationService::stop() {
    if (!running_) {
        return;
    }
    
    running_ = false;
    
    if (task_handle_) {
        vTaskDelete(task_handle_);
        task_handle_ = nullptr;
    }
    
    uart_driver_delete(UART_NUM);
    ESP_LOGI(TAG, "UART communication service stopped");
}

void UartCommunicationService::task_trampoline(void* arg) {
    reinterpret_cast<UartCommunicationService*>(arg)->task();
}

void UartCommunicationService::task() {
    ESP_LOGI(TAG, "UART communication task started");
    
    while (running_) {
        // Read data from UART
        uint8_t data[UART_BUFFER_SIZE];
        int length = uart_read_bytes(UART_NUM, data, UART_BUFFER_SIZE, pdMS_TO_TICKS(100));
        
        if (length > 0) {
            // Check if this looks like valid data (starts with our start byte)
            if (data[0] == UART_START_BYTE) {
                ESP_LOGI(TAG, "Received %d bytes: %02X %02X %02X %02X %02X %02X %02X %02X...", 
                         length,
                         length > 0 ? data[0] : 0,
                         length > 1 ? data[1] : 0,
                         length > 2 ? data[2] : 0,
                         length > 3 ? data[3] : 0,
                         length > 4 ? data[4] : 0,
                         length > 5 ? data[5] : 0,
                         length > 6 ? data[6] : 0,
                         length > 7 ? data[7] : 0);
            } else {
                // This is likely noise - just log occasionally
                static uint32_t noise_count = 0;
                if (++noise_count % 100 == 0) {
                    ESP_LOGW(TAG, "UART noise detected (%lu times): %02X %02X %02X %02X... (UART not connected?)", 
                             noise_count, data[0], data[1], data[2], data[3]);
                }
            }
            
            processReceivedData(data, length);
        }
        
        // Small delay to prevent task from consuming too much CPU
        vTaskDelay(pdMS_TO_TICKS(1));
    }
    
    ESP_LOGI(TAG, "UART communication task ended");
}

void UartCommunicationService::processReceivedData(const uint8_t* data, size_t length) {
    for (size_t i = 0; i < length; i++) {
        uint8_t byte = data[i];
        
        if (!in_message_) {
            // Looking for start byte
            if (byte == UART_START_BYTE) {
                in_message_ = true;
                message_buffer_[0] = byte;
                message_buffer_pos_ = 1;
            }
        } else {
            // Building message
            if (message_buffer_pos_ >= UART_MAX_MESSAGE_SIZE) {
                // Buffer overflow, reset
                in_message_ = false;
                message_buffer_pos_ = 0;
                ESP_LOGW(TAG, "Message buffer overflow, resetting");
                continue;
            }
            
            message_buffer_[message_buffer_pos_++] = byte;
            
            // Check for end byte
            if (byte == UART_END_BYTE && message_buffer_pos_ >= 6) {
                // Complete message received
                processMessage(message_buffer_, message_buffer_pos_);
                
                // Reset for next message
                in_message_ = false;
                message_buffer_pos_ = 0;
            }
        }
    }
}

void UartCommunicationService::processMessage(const uint8_t* data, size_t length) {
    if (length < 6) {
        ESP_LOGW(TAG, "Message too short: %zu bytes", length);
        return;
    }
    
    // Verify framing
    if (data[0] != UART_START_BYTE || data[length - 1] != UART_END_BYTE) {
        ESP_LOGW(TAG, "Invalid message framing");
        return;
    }
    
    // Verify checksum
    uint8_t calculated_checksum = calculateChecksum(data + 1, length - 3); // Exclude start, checksum, end
    uint8_t received_checksum = data[length - 2];
    
    if (calculated_checksum != received_checksum) {
        // Only log checksum mismatches occasionally to reduce noise
        static uint32_t checksum_error_count = 0;
        if (++checksum_error_count % 50 == 0) {
            ESP_LOGW(TAG, "Checksum mismatch (%lu times): expected %02X, got %02X (UART noise?)", 
                     checksum_error_count, calculated_checksum, received_checksum);
        }
        return;
    }
    
    // Extract payload
    size_t payload_length = length - 6; // Remove framing bytes
    const uint8_t* payload = data + 3; // Skip start byte, message type, payload length
    
    // Decode nanopb message
    PB_ToSmartknob to_smartknob = PB_ToSmartknob_init_zero;
    pb_istream_t stream = pb_istream_from_buffer(payload, payload_length);
    
    if (!pb_decode(&stream, PB_ToSmartknob_fields, &to_smartknob)) {
        // Only log nanopb decode errors occasionally to reduce noise
        static uint32_t decode_error_count = 0;
        if (++decode_error_count % 50 == 0) {
            ESP_LOGW(TAG, "Failed to decode nanopb message (%lu times): %s (UART noise?)", 
                     decode_error_count, PB_GET_ERROR(&stream));
        }
        return;
    }
    
    ESP_LOGD(TAG, "Received message type: %d, nonce: %u", to_smartknob.which_payload, to_smartknob.nonce);
    
    // Process message based on type
    switch (to_smartknob.which_payload) {
        case PB_ToSmartknob_haptics_config_tag:
            if (haptics_config_callback_) {
                haptics_config_callback_(to_smartknob.payload.haptics_config);
            }
            break;
            
        case PB_ToSmartknob_lighting_config_tag:
            if (lighting_config_callback_) {
                lighting_config_callback_(to_smartknob.payload.lighting_config);
            }
            break;
            
        case PB_ToSmartknob_temperature_config_tag:
            if (temperature_config_callback_) {
                temperature_config_callback_(to_smartknob.payload.temperature_config);
            }
            break;
            
        case PB_ToSmartknob_haptic_event_tag:
            if (haptic_event_callback_) {
                haptic_event_callback_(to_smartknob.payload.haptic_event);
            }
            break;
            
        case PB_ToSmartknob_light_event_tag:
            if (light_event_callback_) {
                light_event_callback_(to_smartknob.payload.light_event);
            }
            break;
            
        default:
            ESP_LOGW(TAG, "Unknown message type: %d", to_smartknob.which_payload);
            break;
    }
}

uint8_t UartCommunicationService::calculateChecksum(const uint8_t* data, size_t length) {
    uint8_t checksum = 0;
    for (size_t i = 0; i < length; i++) {
        checksum ^= data[i];
    }
    return checksum;
}

esp_err_t UartCommunicationService::sendMessage(const uint8_t* data, size_t length) {
    if (!running_) {
        return ESP_ERR_INVALID_STATE;
    }
    
    // Log outgoing data for debugging
    ESP_LOGI(TAG, "Sending %d bytes: %02X %02X %02X %02X %02X %02X %02X %02X...", 
             length,
             length > 0 ? data[0] : 0,
             length > 1 ? data[1] : 0,
             length > 2 ? data[2] : 0,
             length > 3 ? data[3] : 0,
             length > 4 ? data[4] : 0,
             length > 5 ? data[5] : 0,
             length > 6 ? data[6] : 0,
             length > 7 ? data[7] : 0);
    
    int ret = uart_write_bytes(UART_NUM, data, length);
    if (ret != length) {
        ESP_LOGE(TAG, "Failed to send UART message");
        return ESP_FAIL;
    }
    
    // Small delay to prevent overwhelming the receiver
    vTaskDelay(pdMS_TO_TICKS(1));
    
    return ESP_OK;
}

template<typename T>
esp_err_t UartCommunicationService::encodeAndSendMessage(const T& message, pb_size_t payload_type) {
    // Create FromSmartKnob message
    PB_FromSmartKnob from_smartknob = PB_FromSmartKnob_init_zero;
    from_smartknob.protocol_version = 1;
    
    // Set the payload
    switch (payload_type) {
        case PB_FromSmartKnob_angle_change_event_tag:
            from_smartknob.payload.angle_change_event = *(const PB_AngleChangeEvent*)&message;
            break;
        case PB_FromSmartKnob_detent_reached_event_tag:
            from_smartknob.payload.detent_reached_event = *(const PB_DetentReachedEvent*)&message;
            break;
        case PB_FromSmartKnob_snap_point_reached_event_tag:
            from_smartknob.payload.snap_point_reached_event = *(const PB_SnapPointReachedEvent*)&message;
            break;
        case PB_FromSmartKnob_end_stop_reached_event_tag:
            from_smartknob.payload.end_stop_reached_event = *(const PB_EndStopReachedEvent*)&message;
            break;
        case PB_FromSmartKnob_system_startup_event_tag:
            from_smartknob.payload.system_startup_event = *(const PB_SystemStartupEvent*)&message;
            break;
        case PB_FromSmartKnob_motor_calibration_event_tag:
            from_smartknob.payload.motor_calibration_event = *(const PB_MotorCalibrationEvent*)&message;
            break;
        case PB_FromSmartKnob_sensor_test_event_tag:
            from_smartknob.payload.sensor_test_event = *(const PB_SensorTestEvent*)&message;
            break;
        case PB_FromSmartKnob_temperature_change_event_tag:
            from_smartknob.payload.temperature_change_event = *(const PB_TemperatureChangeEvent*)&message;
            break;
        case PB_FromSmartKnob_tmc_status_event_tag:
            from_smartknob.payload.tmc_status_event = *(const PB_TMCStatusEvent*)&message;
            break;
        default:
            ESP_LOGE(TAG, "Unknown payload type: %d", payload_type);
            return ESP_ERR_INVALID_ARG;
    }
    
    from_smartknob.which_payload = payload_type;
    
    // Encode nanopb message
    uint8_t payload_buffer[UART_MAX_PAYLOAD_SIZE];
    pb_ostream_t stream = pb_ostream_from_buffer(payload_buffer, sizeof(payload_buffer));
    
    if (!pb_encode(&stream, PB_FromSmartKnob_fields, &from_smartknob)) {
        ESP_LOGE(TAG, "Failed to encode nanopb message: %s", PB_GET_ERROR(&stream));
        return ESP_FAIL;
    }
    
    // Create framed message
    uint8_t message_buffer[UART_MAX_MESSAGE_SIZE];
    size_t pos = 0;
    
    message_buffer[pos++] = UART_START_BYTE;
    message_buffer[pos++] = payload_type; // Message type
    message_buffer[pos++] = stream.bytes_written; // Payload length
    
    memcpy(message_buffer + pos, payload_buffer, stream.bytes_written);
    pos += stream.bytes_written;
    
    // Calculate and add checksum
    uint8_t checksum = calculateChecksum(message_buffer + 1, pos - 1);
    message_buffer[pos++] = checksum;
    
    message_buffer[pos++] = UART_END_BYTE;
    
    return sendMessage(message_buffer, pos);
}

// Send outgoing messages
esp_err_t UartCommunicationService::sendAngleChangeEvent(const PB_AngleChangeEvent& event) {
    return encodeAndSendMessage(event, PB_FromSmartKnob_angle_change_event_tag);
}

esp_err_t UartCommunicationService::sendDetentReachedEvent(const PB_DetentReachedEvent& event) {
    return encodeAndSendMessage(event, PB_FromSmartKnob_detent_reached_event_tag);
}

esp_err_t UartCommunicationService::sendSnapPointReachedEvent(const PB_SnapPointReachedEvent& event) {
    return encodeAndSendMessage(event, PB_FromSmartKnob_snap_point_reached_event_tag);
}

esp_err_t UartCommunicationService::sendEndStopReachedEvent(const PB_EndStopReachedEvent& event) {
    return encodeAndSendMessage(event, PB_FromSmartKnob_end_stop_reached_event_tag);
}

esp_err_t UartCommunicationService::sendSystemStartupEvent(const PB_SystemStartupEvent& event) {
    ESP_LOGI(TAG, "📤 Sending SystemStartupEvent: ready=%d, motor=%d, sensor=%d, temp=%d", 
             event.system_ready, event.motor_initialized, event.sensor_initialized, event.temperature_sensor_ready);
    esp_err_t ret = encodeAndSendMessage(event, PB_FromSmartKnob_system_startup_event_tag);
    if (ret == ESP_OK) {
        ESP_LOGI(TAG, "✅ SystemStartupEvent sent successfully over UART");
    } else {
        ESP_LOGE(TAG, "❌ Failed to send SystemStartupEvent: %s", esp_err_to_name(ret));
    }
    return ret;
}

esp_err_t UartCommunicationService::sendMotorCalibrationEvent(const PB_MotorCalibrationEvent& event) {
    ESP_LOGI(TAG, "📤 Sending MotorCalibrationEvent: state=%d, progress=%d", event.state, event.progress);
    esp_err_t ret = encodeAndSendMessage(event, PB_FromSmartKnob_motor_calibration_event_tag);
    if (ret == ESP_OK) {
        ESP_LOGI(TAG, "✅ MotorCalibrationEvent sent successfully over UART");
    } else {
        ESP_LOGE(TAG, "❌ Failed to send MotorCalibrationEvent: %s", esp_err_to_name(ret));
    }
    return ret;
}

esp_err_t UartCommunicationService::sendSensorTestEvent(const PB_SensorTestEvent& event) {
    ESP_LOGI(TAG, "📤 Sending SensorTestEvent: state=%d, working=%d", event.state, event.sensor_working);
    esp_err_t ret = encodeAndSendMessage(event, PB_FromSmartKnob_sensor_test_event_tag);
    if (ret == ESP_OK) {
        ESP_LOGI(TAG, "✅ SensorTestEvent sent successfully over UART");
    } else {
        ESP_LOGE(TAG, "❌ Failed to send SensorTestEvent: %s", esp_err_to_name(ret));
    }
    return ret;
}

esp_err_t UartCommunicationService::sendTemperatureChangeEvent(const PB_TemperatureChangeEvent& event) {
    return encodeAndSendMessage(event, PB_FromSmartKnob_temperature_change_event_tag);
}

esp_err_t UartCommunicationService::sendTMCStatusEvent(const PB_TMCStatusEvent& event) {
    return encodeAndSendMessage(event, PB_FromSmartKnob_tmc_status_event_tag);
}

// Set callback functions
void UartCommunicationService::setHapticsConfigCallback(void (*callback)(const PB_HapticsConfig&)) {
    haptics_config_callback_ = callback;
}

void UartCommunicationService::setLightingConfigCallback(void (*callback)(const PB_LightingConfig&)) {
    lighting_config_callback_ = callback;
}

void UartCommunicationService::setTemperatureConfigCallback(void (*callback)(const PB_TemperatureConfig&)) {
    temperature_config_callback_ = callback;
}

void UartCommunicationService::setHapticEventCallback(void (*callback)(const PB_HapticEvent&)) {
    haptic_event_callback_ = callback;
}

void UartCommunicationService::setLightEventCallback(void (*callback)(const PB_LightEvent&)) {
    light_event_callback_ = callback;
}