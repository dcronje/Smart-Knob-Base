#include "communication_service.h"
#include "esp_timer.h"
#include "simplefoc_motor_service.h" // for Haptics definition used in convertHapticsToSimple
#include "../../constants.h"
#include "esp_log.h"
#include "esp_err.h"
#include <cstring>

CommunicationService::CommunicationService() 
    : task_handle_(nullptr), running_(false), initialized_(false), message_buffer_pos_(0), in_message_(false) {
}

CommunicationService::~CommunicationService() {
    stop();
}

esp_err_t CommunicationService::initialize() {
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
    
    // Install UART driver with proper TX buffer to prevent message queuing
    // RX buffer: 2048 bytes, TX buffer: 512 bytes (smaller to prevent queuing)
    esp_err_t ret = uart_driver_install(UART_NUM, UART_BUFFER_SIZE * 2, UART_TX_BUFFER_SIZE, 0, NULL, 0);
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
    
    // Set UART pins to board-specific mapping
    ret = uart_set_pin(UART_NUM, BOARD_PINS.uart_tx, BOARD_PINS.uart_rx, UART_PIN_NO_CHANGE, UART_PIN_NO_CHANGE);
    if (ret != ESP_OK) {
        ESP_LOGE(TAG, "Failed to set UART pins: %s", esp_err_to_name(ret));
        uart_driver_delete(UART_NUM);
        return ret;
    }
    
    initialized_ = true;
    ESP_LOGI(TAG, "UART communication service initialized successfully");
    ESP_LOGI(TAG, "UART config: baud=%d, data_bits=%d, stop_bits=%d, parity=%d", 
             UART_BAUD_RATE, UART_DATA_8_BITS, UART_STOP_BITS_1, UART_PARITY_DISABLE);
    ESP_LOGI(TAG, "UART pins: TX=%d, RX=%d", BOARD_PINS.uart_tx, BOARD_PINS.uart_rx);
    return ESP_OK;
}

esp_err_t CommunicationService::startService() {
    return start(5, 1);  // Default priority 5, core 1
}

esp_err_t CommunicationService::stopService() {
    stop();
    return ESP_OK;
}

bool CommunicationService::isReady() const {
    return initialized_ && running_;
}

const char* CommunicationService::getServiceName() const {
    return "UartCommunication";
}

esp_err_t CommunicationService::start(UBaseType_t task_prio, BaseType_t core) {
    if (running_) {
        ESP_LOGW(TAG, "UART communication service already running");
        return ESP_OK;
    }
    
    running_ = true;
    
    // Create task
    BaseType_t ret = xTaskCreatePinnedToCore(
        task_trampoline,
        "uart_comm_task",
        8192,  // Increased stack size for haptics config processing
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

void CommunicationService::stop() {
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

void CommunicationService::task_trampoline(void* arg) {
    reinterpret_cast<CommunicationService*>(arg)->task();
}

void CommunicationService::task() {
    ESP_LOGI(TAG, "UART communication task started");
    last_ready_beacon_ms_ = 0;
    boot_id_ = (uint32_t)esp_timer_get_time();
    ready_acknowledged_ = false;
    
    while (running_) {
        // Read data from UART
        uint8_t data[UART_BUFFER_SIZE];
        int length = uart_read_bytes(UART_NUM, data, UART_BUFFER_SIZE, pdMS_TO_TICKS(500));
        
        if (length > 0) {
            // Check if this looks like valid data (starts with our start byte)
            if (data[0] == UART_START_BYTE) {
                // Only log occasionally to reduce noise
                static uint32_t message_count = 0;
                if (++message_count % 50 == 0) {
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
                }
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
        
        // Periodic READY_BEACON until acknowledged
        uint32_t now_ms = (uint32_t)(esp_timer_get_time() / 1000);
        if (!ready_acknowledged_ && (now_ms - last_ready_beacon_ms_ >= 1000)) {
            uint8_t payload[8];
            // nonce (2 bytes) + bootId (4 bytes) + reserved (2 bytes)
            uint16_t nonce = (uint16_t)(now_ms & 0xFFFF);
            memcpy(payload + 0, &nonce, 2);
            memcpy(payload + 2, &boot_id_, 4);
            uint16_t reserved = 0;
            memcpy(payload + 6, &reserved, 2);
            sendSimpleEventWithPriority(MSG_TYPE_READY_BEACON, payload, sizeof(payload));
            last_ready_beacon_ms_ = now_ms;
        }

        // Yield to other tasks (zero delay = yield without fixed wait time for lower latency)
        vTaskDelay(0);
    }
    
    ESP_LOGI(TAG, "UART communication task ended");
}

void CommunicationService::processReceivedData(const uint8_t* data, size_t length) {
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
            
            // We need at least: START(1) + TYPE(1) + LEN(2) = 4 bytes to know the payload length
            if (message_buffer_pos_ >= 4) {
                // Extract payload length from bytes 2-3 (little-endian)
                uint16_t payload_length = message_buffer_[2] | ((uint16_t)message_buffer_[3] << 8);
                
                // Calculate expected total message length: START + TYPE + LEN(2) + PAYLOAD + CHECKSUM + END
                size_t expected_length = 1 + 1 + 2 + payload_length + 1 + 1;
                
                // Validate expected length is reasonable
                if (expected_length > UART_MAX_MESSAGE_SIZE) {
                    ESP_LOGW(TAG, "Invalid payload length %u (expected total %zu > max %d), resetting", 
                             payload_length, expected_length, UART_MAX_MESSAGE_SIZE);
                    in_message_ = false;
                    message_buffer_pos_ = 0;
                    continue;
                }
                
                // Check if we have received the complete message
                if (message_buffer_pos_ >= expected_length) {
                    // Verify end byte is in the correct position
                    if (message_buffer_[expected_length - 1] == UART_END_BYTE) {
                        // Complete message received with valid framing
                        processMessage(message_buffer_, expected_length);
                    } else {
                        ESP_LOGW(TAG, "Expected END byte at position %zu, got 0x%02X (frame error)", 
                                 expected_length - 1, message_buffer_[expected_length - 1]);
                    }
                    
                    // Reset for next message
                    in_message_ = false;
                    message_buffer_pos_ = 0;
                }
            }
        }
    }
}

void CommunicationService::processMessage(const uint8_t* data, size_t length) {
    // Only log occasionally to reduce noise
    static uint32_t process_count = 0;
    if (++process_count % 20 == 0) {
        ESP_LOGI(TAG, "processMessage called with %zu bytes", length);
    }
    
    // Minimum length: START(1) + TYPE(1) + LEN(2) + CHECKSUM(1) + END(1) = 6 bytes
    if (length < 6) {
        ESP_LOGW(TAG, "Message too short: %zu bytes (minimum 6)", length);
        return;
    }
    
    // Verify framing
    if (data[0] != UART_START_BYTE || data[length - 1] != UART_END_BYTE) {
        ESP_LOGW(TAG, "Invalid message framing: start=0x%02X, end=0x%02X", data[0], data[length - 1]);
        return;
    }
    
    // Verify checksum (excludes START, includes TYPE + LEN(2) + PAYLOAD)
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
    
    // Extract payload using simple protocol with 2-byte length field
    uint8_t msg_type = data[1];
    uint16_t payload_length = data[2] | ((uint16_t)data[3] << 8); // Little-endian
    const uint8_t* payload = data + 4; // Skip start byte, message type, payload length (2 bytes)
    
    // Process message based on simple protocol message type
    switch (msg_type) {
        case MSG_TYPE_READY_ACK: {
            ESP_LOGI(TAG, "Received READY_ACK from controller");
            ready_acknowledged_ = true;
            break;
        }
        case MSG_TYPE_HAPTICS_CONFIG: // Haptics Config
            ESP_LOGI(TAG, "Processing haptics config message");
            if (haptics_config_callback_) {
                SimpleHapticsConfig haptics_config = decodeHapticsConfigSimple(payload, payload_length);
                ESP_LOGI(TAG, "Calling haptics config callback");
                haptics_config_callback_(haptics_config);
                ESP_LOGI(TAG, "Haptics config callback completed");
            } else {
                ESP_LOGW(TAG, "Haptics config callback is null!");
            }
            break;
            
        case MSG_TYPE_REQUEST_HAPTICS_CONFIG: // Request Haptics Config
            ESP_LOGI(TAG, "Received request for haptics config (MSG_TYPE 0x05)");
            // Send current haptics config back
            if (get_current_haptics_callback_) {
                sendCurrentHapticsConfig();
            } else {
                ESP_LOGW(TAG, "Haptics config callback is null - cannot retrieve current config");
            }
            break;
            
        case MSG_TYPE_MOTOR_CONFIG: // Motor Config
            ESP_LOGI(TAG, "Processing motor config message");
            if (motor_config_callback_) {
                SimpleMotorConfig motor_config = decodeMotorConfigSimple(payload, payload_length);
                ESP_LOGI(TAG, "Calling motor config callback");
                motor_config_callback_(motor_config);
                ESP_LOGI(TAG, "Motor config callback completed");
            } else {
                ESP_LOGW(TAG, "Motor config callback is null!");
            }
            break;
            
        case MSG_TYPE_REQUEST_MOTOR_CONFIG: // Request Motor Config
            ESP_LOGI(TAG, "Received request for motor config (MSG_TYPE 0x08)");
            // Send current motor config back
            if (get_current_motor_callback_) {
                sendCurrentMotorConfig();
            } else {
                ESP_LOGW(TAG, "Motor config callback is null - cannot retrieve current config");
            }
            break;
            
        case MSG_TYPE_TEMPERATURE_CONFIG: // Temperature Config
            ESP_LOGI(TAG, "Processing temperature config message");
            if (temperature_config_callback_) {
                SimpleTemperatureConfig temp_config = decodeTemperatureConfigSimple(payload, payload_length);
                ESP_LOGI(TAG, "Calling temperature config callback");
                temperature_config_callback_(temp_config);
                ESP_LOGI(TAG, "Temperature config callback completed");
            } else {
                ESP_LOGW(TAG, "Temperature config callback is null!");
            }
            break;
            
        case MSG_TYPE_REQUEST_TEMPERATURE_CONFIG: // Request Temperature Config
            ESP_LOGI(TAG, "Received request for temperature config (MSG_TYPE 0x07)");
            // Send current temperature config back
            if (get_current_temperature_callback_) {
                sendCurrentTemperatureConfig();
            } else {
                ESP_LOGW(TAG, "Temperature config callback is null - cannot retrieve current config");
            }
            break;
            
        case MSG_TYPE_LIGHTING_CONFIG: // Lighting Config
            ESP_LOGI(TAG, "Processing lighting config message");
            if (lighting_config_callback_) {
                SimpleLightingConfig lighting_config = decodeLightingConfigSimple(payload, payload_length);
                ESP_LOGI(TAG, "Calling lighting config callback");
                lighting_config_callback_(lighting_config);
                ESP_LOGI(TAG, "Lighting config callback completed");
            } else {
                ESP_LOGW(TAG, "Lighting config callback is null!");
            }
            break;
            
        case MSG_TYPE_REQUEST_LIGHTING_CONFIG: // Request Lighting Config
            ESP_LOGI(TAG, "Received request for lighting config (MSG_TYPE 0x06)");
            // Send current lighting config back
            if (get_current_lighting_callback_) {
                sendCurrentLightingConfig();
            } else {
                ESP_LOGW(TAG, "Lighting config callback is null - cannot retrieve current config");
            }
            break;
            
        case MSG_TYPE_REQUEST_STATE: // Request State
            ESP_LOGI(TAG, "Received request for state");
            // TODO: Send current state back
            break;
            
        default:
            ESP_LOGW(TAG, "Unknown simple message type: %d", msg_type);
            break;
    }
}

SimpleHapticsConfig CommunicationService::decodeHapticsConfigSimple(const uint8_t* data, size_t length) {
    SimpleHapticsConfig config = {};
    
    if (length < 1) {
        ESP_LOGW(TAG, "Haptics config data too short: %zu bytes", length);
        return config;
    }
    
    size_t offset = 0;
    
    // Config ID length (1 byte)
    uint8_t config_id_len = data[offset++];
    
    if (length < 1 + config_id_len + 25) { // 1 + config_id_len + 1 (snap_detents) + 6*4 bytes for floats/ints
        ESP_LOGW(TAG, "Haptics config data too short for config_id_len %d: %zu bytes", config_id_len, length);
        return config;
    }
    
    // Config ID (variable length)
    if (config_id_len > 0 && config_id_len <= 32) { // Reasonable limit
        memcpy(config.config_id, data + offset, config_id_len);
        config.config_id[config_id_len] = '\0'; // Null terminate
        offset += config_id_len;
    }
    
    // Angle (4 bytes, little-endian)
    memcpy(&config.angle, data + offset, 4);
    offset += 4;
    
    // Detent count (4 bytes, little-endian)
    memcpy(&config.detent_count, data + offset, 4);
    offset += 4;
    
    // Snap detents (1 byte) - 0 = false, 1 = true
    config.snap_detents = (data[offset] != 0);
    offset += 1;
    
    // Strength (4 bytes, little-endian)
    memcpy(&config.strength, data + offset, 4);
    offset += 4;
    
    // First end stop (4 bytes, little-endian)
    memcpy(&config.first_end_stop, data + offset, 4);
    offset += 4;
    
    // Second end stop (4 bytes, little-endian)
    memcpy(&config.second_end_stop, data + offset, 4);
    offset += 4;
    
    // Global angle revolutions offset (4 bytes, little-endian)
    memcpy(&config.global_angle_revolutions_offset, data + offset, 4);
    offset += 4;
    
    ESP_LOGI(TAG, "Decoded haptics config: ID='%s', Angle=%.1f, Detents=%d, SnapDetents=%s, Strength=%.1f, EndStops=%.1f,%.1f, RevolutionsOffset=%d",
             config.config_id, config.angle, config.detent_count, config.snap_detents ? "true" : "false", config.strength, 
             config.first_end_stop, config.second_end_stop, config.global_angle_revolutions_offset);
    
    return config;
}

uint8_t CommunicationService::calculateChecksum(const uint8_t* data, size_t length) {
    uint8_t checksum = 0;
    for (size_t i = 0; i < length; i++) {
        checksum ^= data[i];
    }
    return checksum;
}

esp_err_t CommunicationService::sendMessage(const uint8_t* data, size_t length) {
    if (!running_) {
        return ESP_ERR_INVALID_STATE;
    }
    
    // Log outgoing data for debugging (only occasionally to reduce noise)
    static uint32_t send_count = 0;
    if (++send_count % 100 == 0) {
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
    }
    
    // Write to UART - uart_write_bytes will handle TX buffer internally
    int ret = uart_write_bytes(UART_NUM, data, length);
    if (ret < 0) {
        ESP_LOGE(TAG, "Failed to send UART message: error %d", ret);
        return ESP_FAIL;
    }
    if (ret != (int)length) {
        ESP_LOGW(TAG, "Partial UART write: sent %d/%zu bytes (TX back-pressure)", ret, length);
        return ESP_ERR_NO_MEM;
    }
    
    // Yield to other tasks instead of fixed delay (lower latency)
    vTaskDelay(0);
    
    return ESP_OK;
}

esp_err_t CommunicationService::sendMessageWithPriority(const uint8_t* data, size_t length, MessagePriority priority) {
    if (!running_) {
        return ESP_ERR_INVALID_STATE;
    }
    
    // For non-critical messages, check if TX is backed up using a quick wait
    if (priority < MSG_PRIORITY_CRITICAL) {
        // Try to wait for TX to drain with priority-based timeout
        TickType_t timeout_ms = 0;
        switch (priority) {
            case MSG_PRIORITY_HIGH:
                timeout_ms = 50; // Wait up to 50ms for high priority
                break;
            case MSG_PRIORITY_MEDIUM:
                timeout_ms = 10; // Wait up to 10ms for medium priority
                break;
            case MSG_PRIORITY_LOW:
            default:
                timeout_ms = 0; // Don't wait for low priority
                break;
        }
        
        esp_err_t wait_ret = uart_wait_tx_done(UART_NUM, pdMS_TO_TICKS(timeout_ms));
        if (wait_ret != ESP_OK && priority <= MSG_PRIORITY_MEDIUM) {
            // TX is backed up, drop low/medium priority messages
            static uint32_t dropped_count = 0;
            if (++dropped_count % 50 == 0) {
                ESP_LOGW(TAG, "Dropped %lu priority-%d messages (TX backed up)", dropped_count, priority);
            }
            return ESP_ERR_NO_MEM;
        }
    }
    
    // Log outgoing data for debugging (only occasionally to reduce noise)
    static uint32_t send_count = 0;
    if (++send_count % 100 == 0) {
        ESP_LOGI(TAG, "Sending %d bytes (priority %d): %02X %02X %02X %02X %02X %02X %02X %02X...", 
                 length, priority,
                 length > 0 ? data[0] : 0,
                 length > 1 ? data[1] : 0,
                 length > 2 ? data[2] : 0,
                 length > 3 ? data[3] : 0,
                 length > 4 ? data[4] : 0,
                 length > 5 ? data[5] : 0,
                 length > 6 ? data[6] : 0,
                 length > 7 ? data[7] : 0);
    }
    
    // Write to UART - uart_write_bytes will handle TX buffer internally
    int ret = uart_write_bytes(UART_NUM, data, length);
    if (ret < 0) {
        ESP_LOGE(TAG, "Failed to send UART message: error %d", ret);
        return ESP_FAIL;
    }
    if (ret != (int)length) {
        ESP_LOGW(TAG, "Partial UART write: sent %d/%zu bytes (TX back-pressure)", ret, length);
        return ESP_ERR_NO_MEM;
    }
    
    // Yield to other tasks instead of fixed delay (lower latency)
    vTaskDelay(0);
    
    return ESP_OK;
}

esp_err_t CommunicationService::sendSimpleEvent(uint8_t msgType, const void* data, size_t dataSize) {
    if (!running_) {
        return ESP_ERR_INVALID_STATE;
    }
    
    // Validate payload size
    if (dataSize > UART_MAX_PAYLOAD_SIZE) {
        ESP_LOGE(TAG, "Payload size %zu exceeds maximum %d", dataSize, UART_MAX_PAYLOAD_SIZE);
        return ESP_ERR_INVALID_SIZE;
    }
    
    // Create simple protocol message: [START_BYTE][MSG_TYPE][LEN_L][LEN_H][DATA...][CHECKSUM][END_BYTE]
    uint8_t message_buffer[UART_MAX_MESSAGE_SIZE];
    size_t pos = 0;
    
    message_buffer[pos++] = UART_START_BYTE;
    message_buffer[pos++] = msgType;
    
    // 2-byte length field (little-endian)
    uint16_t length16 = (uint16_t)dataSize;
    message_buffer[pos++] = length16 & 0xFF;        // Low byte
    message_buffer[pos++] = (length16 >> 8) & 0xFF; // High byte
    
    if (dataSize > 0 && data != nullptr) {
        memcpy(message_buffer + pos, data, dataSize);
        pos += dataSize;
    }
    
    // Calculate and add checksum (excludes START, includes TYPE + LEN + DATA)
    uint8_t checksum = calculateChecksum(message_buffer + 1, pos - 1);
    message_buffer[pos++] = checksum;
    
    message_buffer[pos++] = UART_END_BYTE;
    
    return sendMessage(message_buffer, pos);
}

esp_err_t CommunicationService::sendSimpleEventWithPriority(uint8_t msgType, const void* data, size_t dataSize) {
    if (!running_) {
        return ESP_ERR_INVALID_STATE;
    }
    
    // Validate payload size
    if (dataSize > UART_MAX_PAYLOAD_SIZE) {
        ESP_LOGE(TAG, "Payload size %zu exceeds maximum %d", dataSize, UART_MAX_PAYLOAD_SIZE);
        return ESP_ERR_INVALID_SIZE;
    }
    
    // Get message priority
    MessagePriority priority = getMessagePriority(msgType);
    
    // Create simple protocol message: [START_BYTE][MSG_TYPE][LEN_L][LEN_H][DATA...][CHECKSUM][END_BYTE]
    uint8_t message_buffer[UART_MAX_MESSAGE_SIZE];
    size_t pos = 0;
    
    message_buffer[pos++] = UART_START_BYTE;
    message_buffer[pos++] = msgType;
    
    // 2-byte length field (little-endian)
    uint16_t length16 = (uint16_t)dataSize;
    message_buffer[pos++] = length16 & 0xFF;        // Low byte
    message_buffer[pos++] = (length16 >> 8) & 0xFF; // High byte
    
    if (dataSize > 0 && data != nullptr) {
        memcpy(message_buffer + pos, data, dataSize);
        pos += dataSize;
    }
    
    // Calculate and add checksum (excludes START, includes TYPE + LEN + DATA)
    uint8_t checksum = calculateChecksum(message_buffer + 1, pos - 1);
    message_buffer[pos++] = checksum;
    
    message_buffer[pos++] = UART_END_BYTE;
    
    return sendMessageWithPriority(message_buffer, pos, priority);
}


// Set callback functions
void CommunicationService::setHapticsConfigCallback(void (*callback)(const SimpleHapticsConfig&)) {
    haptics_config_callback_ = callback;
}

// (duplicate removed)

// (duplicate removed)

void CommunicationService::setHapticEventCallback(void (*callback)(const void*)) {
    haptic_event_callback_ = callback;
}

void CommunicationService::setLightEventCallback(void (*callback)(const void*)) {
    light_event_callback_ = callback;
}

void CommunicationService::setGetCurrentHapticsCallback(SimpleHapticsConfig (*callback)()) {
    get_current_haptics_callback_ = callback;
}

// Helper function to convert Haptics to SimpleHapticsConfig
SimpleHapticsConfig CommunicationService::convertHapticsToSimple(const Haptics& haptics) {
    SimpleHapticsConfig simpleConfig;
    
    // Copy config ID (truncate if too long)
    strncpy(simpleConfig.config_id, haptics.configId.c_str(), sizeof(simpleConfig.config_id) - 1);
    simpleConfig.config_id[sizeof(simpleConfig.config_id) - 1] = '\0';
    
    // Copy other fields
    simpleConfig.angle = haptics.angle;
    simpleConfig.detent_count = haptics.detentCount.value_or(0);
    simpleConfig.snap_detents = haptics.snapDetents.value_or(false);
    simpleConfig.strength = haptics.strength.value_or(1.0f);
    simpleConfig.first_end_stop = haptics.firstEndStop.value_or(-1.0f);
    simpleConfig.second_end_stop = haptics.secondEndStop.value_or(-1.0f);
    simpleConfig.global_angle_revolutions_offset = haptics.globalAngleRevolutionsOffset.value_or(0);
    
    return simpleConfig;
}

esp_err_t CommunicationService::sendCurrentHapticsConfig() {
    SimpleHapticsConfig currentConfig;
    
    if (get_current_haptics_callback_) {
        // Get actual current config from motor service
        currentConfig = get_current_haptics_callback_();
    } else {
        // Fallback to default config if callback not set
        currentConfig = {
            .config_id = "DEFAULT_CFG",
            .angle = 180.0f,
            .detent_count = 8,
            .strength = 1.0f,
            .first_end_stop = -1.0f,  // No end stops
            .second_end_stop = -1.0f, // No end stops
            .global_angle_revolutions_offset = 0
        };
    }
    
    // Encode the config data
    uint8_t configData[32]; // Buffer for encoded config
    size_t offset = 0;
    
    // Config ID length and data
    uint8_t configIdLen = strlen(currentConfig.config_id);
    configData[offset++] = configIdLen;
    memcpy(configData + offset, currentConfig.config_id, configIdLen);
    offset += configIdLen;
    
    // Angle
    memcpy(configData + offset, &currentConfig.angle, 4);
    offset += 4;
    
    // Detent count
    memcpy(configData + offset, &currentConfig.detent_count, 4);
    offset += 4;
    
    // Strength
    memcpy(configData + offset, &currentConfig.strength, 4);
    offset += 4;
    
    // First end stop
    memcpy(configData + offset, &currentConfig.first_end_stop, 4);
    offset += 4;
    
    // Second end stop
    memcpy(configData + offset, &currentConfig.second_end_stop, 4);
    offset += 4;
    
    // Send as haptics config response (use same message type as incoming config)
    return sendSimpleEventWithPriority(MSG_TYPE_HAPTICS_CONFIG, configData, offset);
}

esp_err_t CommunicationService::sendHapticsConfigSuccess(const char* configId) {
    if (!configId) {
        ESP_LOGE(TAG, "sendHapticsConfigSuccess: configId is null");
        return ESP_ERR_INVALID_ARG;
    }
    
    uint8_t configIdLen = static_cast<uint8_t>(strnlen(configId, 32));
    uint8_t payload[33];
    payload[0] = configIdLen;
    if (configIdLen > 0) {
        memcpy(&payload[1], configId, configIdLen);
    }
    
    ESP_LOGI(TAG, "Sending haptics config success for configId: %s", configId);
    return sendSimpleEventWithPriority(MSG_TYPE_HAPTICS_CONFIG_SUCCESS, payload, 1 + configIdLen);
}

esp_err_t CommunicationService::sendHapticsConfigFailed(const char* configId, const char* errorMessage) {
    if (!configId) {
        ESP_LOGE(TAG, "sendHapticsConfigFailed: configId is null");
        return ESP_ERR_INVALID_ARG;
    }
    
    uint8_t configIdLen = static_cast<uint8_t>(strnlen(configId, 32));
    uint8_t errorMsgLen = errorMessage ? static_cast<uint8_t>(strnlen(errorMessage, 128)) : 0;
    
    // Payload: [configIdLen][configId][errorMsgLen][errorMessage]
    uint8_t payload[165]; // 1 + 32 + 1 + 128 + some margin
    size_t offset = 0;
    
    payload[offset++] = configIdLen;
    if (configIdLen > 0) {
        memcpy(&payload[offset], configId, configIdLen);
        offset += configIdLen;
    }
    
    payload[offset++] = errorMsgLen;
    if (errorMsgLen > 0) {
        memcpy(&payload[offset], errorMessage, errorMsgLen);
        offset += errorMsgLen;
    }
    
    ESP_LOGE(TAG, "Sending haptics config failed for configId: %s, error: %s", configId, errorMessage ? errorMessage : "unknown");
    return sendSimpleEventWithPriority(MSG_TYPE_HAPTICS_CONFIG_FAILED, payload, offset);
}

// Priority-based message handling
MessagePriority CommunicationService::getMessagePriority(uint8_t msgType) {
    switch (msgType) {
        // Critical priority - system events that must never be dropped
        case MSG_TYPE_SYSTEM_STARTUP_EVENT:
        case MSG_TYPE_MOTOR_CALIBRATION_EVENT:
            return MSG_PRIORITY_CRITICAL;
            
        // High priority - config responses and important events
        case MSG_TYPE_HAPTICS_CONFIG:
        case MSG_TYPE_LIGHTING_CONFIG:
        case MSG_TYPE_TEMPERATURE_CONFIG:
        case MSG_TYPE_MOTOR_CONFIG:
        case MSG_TYPE_HAPTICS_CONFIGURED_EVENT:
        case MSG_TYPE_HAPTICS_CONFIG_SUCCESS:
        case MSG_TYPE_HAPTICS_CONFIG_FAILED:
        case MSG_TYPE_LIGHTING_CONFIGURED_EVENT:
        case MSG_TYPE_TEMPERATURE_CONFIGURED_EVENT:
            return MSG_PRIORITY_HIGH;
            
        // Medium priority - user interaction events
        case MSG_TYPE_DETENT_REACHED_EVENT:
        case MSG_TYPE_SNAP_POINT_REACHED_EVENT:
        case MSG_TYPE_END_STOP_REACHED_EVENT:
        case MSG_TYPE_TEMPERATURE_CHANGE_EVENT:
        case MSG_TYPE_TMC_STATUS_EVENT:
            return MSG_PRIORITY_MEDIUM;
            
        // Low priority - frequent events that can be dropped
        case MSG_TYPE_ANGLE_CHANGE_EVENT:
        default:
            return MSG_PRIORITY_LOW;
    }
}

bool CommunicationService::shouldDropMessage(MessagePriority priority, size_t tx_buffer_size) {
    // Define thresholds for each priority level
    switch (priority) {
        case MSG_PRIORITY_CRITICAL:
            // Never drop critical messages
            return false;
            
        case MSG_PRIORITY_HIGH:
            // Drop high priority only when buffer is very full (>450/512 bytes)
            return tx_buffer_size > 450;
            
        case MSG_PRIORITY_MEDIUM:
            // Drop medium priority when buffer is getting full (>350/512 bytes)
            return tx_buffer_size > 350;
            
        case MSG_PRIORITY_LOW:
        default:
            // Drop low priority messages early (>200/512 bytes)
            return tx_buffer_size > 200;
    }
}

// Callback setter methods
void CommunicationService::setMotorConfigCallback(void (*callback)(const SimpleMotorConfig&)) {
    motor_config_callback_ = callback;
}

void CommunicationService::setTemperatureConfigCallback(void (*callback)(const SimpleTemperatureConfig&)) {
    temperature_config_callback_ = callback;
}

void CommunicationService::setLightingConfigCallback(void (*callback)(const SimpleLightingConfig&)) {
    lighting_config_callback_ = callback;
}

void CommunicationService::setGetCurrentMotorCallback(SimpleMotorConfig (*callback)()) {
    get_current_motor_callback_ = callback;
}

void CommunicationService::setGetCurrentTemperatureCallback(SimpleTemperatureConfig (*callback)()) {
    get_current_temperature_callback_ = callback;
}

void CommunicationService::setGetCurrentLightingCallback(SimpleLightingConfig (*callback)()) {
    get_current_lighting_callback_ = callback;
}

// Send current config methods
esp_err_t CommunicationService::sendCurrentMotorConfig() {
    SimpleMotorConfig currentConfig;
    
    if (get_current_motor_callback_) {
        currentConfig = get_current_motor_callback_();
    } else {
        // Fallback to default config
        currentConfig = {
            .enabled = true,
            .max_torque = 5.0f,
            .velocity_limit = 10000.0f,
            .calibration_status = false,
            .pid_p = 4.0f,
            .pid_i = 0.0f,
            .pid_d = 0.04f,
            .pid_output_ramp = 10000.0f,
            .pid_limit = 10.0f
        };
    }
    
    // Encode the config data
    uint8_t configData[64]; // Buffer for encoded config
    size_t offset = 0;
    
    // Enabled
    configData[offset++] = currentConfig.enabled ? 1 : 0;
    
    // Max torque
    memcpy(configData + offset, &currentConfig.max_torque, 4);
    offset += 4;
    
    // Velocity limit
    memcpy(configData + offset, &currentConfig.velocity_limit, 4);
    offset += 4;
    
    // Calibration status
    configData[offset++] = currentConfig.calibration_status ? 1 : 0;
    
    // PID gains
    memcpy(configData + offset, &currentConfig.pid_p, 4);
    offset += 4;
    memcpy(configData + offset, &currentConfig.pid_i, 4);
    offset += 4;
    memcpy(configData + offset, &currentConfig.pid_d, 4);
    offset += 4;
    memcpy(configData + offset, &currentConfig.pid_output_ramp, 4);
    offset += 4;
    memcpy(configData + offset, &currentConfig.pid_limit, 4);
    offset += 4;
    
    return sendSimpleEventWithPriority(MSG_TYPE_MOTOR_CONFIG, configData, offset);
}

esp_err_t CommunicationService::sendCurrentTemperatureConfig() {
    SimpleTemperatureConfig currentConfig;
    
    if (get_current_temperature_callback_) {
        currentConfig = get_current_temperature_callback_();
    } else {
        // Fallback to default config
        currentConfig = {
            .warning_temp = 40.0f,
            .critical_temp = 50.0f,
            .auto_shutdown = true
        };
    }
    
    // Encode the config data
    uint8_t configData[32]; // Buffer for encoded config
    size_t offset = 0;
    
    // Warning temperature
    memcpy(configData + offset, &currentConfig.warning_temp, 4);
    offset += 4;
    
    // Critical temperature
    memcpy(configData + offset, &currentConfig.critical_temp, 4);
    offset += 4;
    
    // Auto shutdown
    configData[offset++] = currentConfig.auto_shutdown ? 1 : 0;
    
    return sendSimpleEventWithPriority(MSG_TYPE_TEMPERATURE_CONFIG, configData, offset);
}

esp_err_t CommunicationService::sendCurrentLightingConfig() {
    SimpleLightingConfig currentConfig;
    
    if (get_current_lighting_callback_) {
        currentConfig = get_current_lighting_callback_();
    } else {
        // Fallback to default config
        currentConfig = {
            .mode = 1,
            .red = 255,
            .green = 0,
            .blue = 0,
            .brightness = 100,
            .animation_speed = 50
        };
    }
    
    // Encode the config data
    uint8_t configData[32]; // Buffer for encoded config
    size_t offset = 0;
    
    // Mode
    configData[offset++] = currentConfig.mode;
    
    // RGB components
    configData[offset++] = currentConfig.red;
    configData[offset++] = currentConfig.green;
    configData[offset++] = currentConfig.blue;
    
    // Brightness and animation speed
    configData[offset++] = currentConfig.brightness;
    configData[offset++] = currentConfig.animation_speed;
    
    return sendSimpleEventWithPriority(MSG_TYPE_LIGHTING_CONFIG, configData, offset);
}

// Decoding functions
SimpleMotorConfig CommunicationService::decodeMotorConfigSimple(const uint8_t* data, size_t length) {
    SimpleMotorConfig config = {};
    
    if (length < 1) {
        ESP_LOGW(TAG, "Motor config data too short: %zu bytes", length);
        return config;
    }
    
    size_t offset = 0;
    
    // Enabled
    if (offset >= length) {
        ESP_LOGW(TAG, "Motor config data incomplete (enabled)");
        return config;
    }
    config.enabled = data[offset++] != 0;
    
    // Max torque
    if (offset + 4 > length) {
        ESP_LOGW(TAG, "Motor config data incomplete (max_torque)");
        return config;
    }
    memcpy(&config.max_torque, data + offset, 4);
    offset += 4;
    
    // Velocity limit
    if (offset + 4 > length) {
        ESP_LOGW(TAG, "Motor config data incomplete (velocity_limit)");
        return config;
    }
    memcpy(&config.velocity_limit, data + offset, 4);
    offset += 4;
    
    // Calibration status
    if (offset >= length) {
        ESP_LOGW(TAG, "Motor config data incomplete (calibration_status)");
        return config;
    }
    config.calibration_status = data[offset++] != 0;
    
    // PID gains
    if (offset + 20 > length) {
        ESP_LOGW(TAG, "Motor config data incomplete (PID gains)");
        return config;
    }
    memcpy(&config.pid_p, data + offset, 4); offset += 4;
    memcpy(&config.pid_i, data + offset, 4); offset += 4;
    memcpy(&config.pid_d, data + offset, 4); offset += 4;
    memcpy(&config.pid_output_ramp, data + offset, 4); offset += 4;
    memcpy(&config.pid_limit, data + offset, 4); offset += 4;
    
    ESP_LOGI(TAG, "Decoded motor config: enabled=%s, max_torque=%.2f, velocity_limit=%.2f", 
             config.enabled ? "true" : "false", config.max_torque, config.velocity_limit);
    
    return config;
}

SimpleTemperatureConfig CommunicationService::decodeTemperatureConfigSimple(const uint8_t* data, size_t length) {
    SimpleTemperatureConfig config = {};
    
    if (length < 1) {
        ESP_LOGW(TAG, "Temperature config data too short: %zu bytes", length);
        return config;
    }
    
    size_t offset = 0;
    
    // Warning temperature
    if (offset + 4 > length) {
        ESP_LOGW(TAG, "Temperature config data incomplete (warning_temp)");
        return config;
    }
    memcpy(&config.warning_temp, data + offset, 4);
    offset += 4;
    
    // Critical temperature
    if (offset + 4 > length) {
        ESP_LOGW(TAG, "Temperature config data incomplete (critical_temp)");
        return config;
    }
    memcpy(&config.critical_temp, data + offset, 4);
    offset += 4;
    
    // Auto shutdown
    if (offset >= length) {
        ESP_LOGW(TAG, "Temperature config data incomplete (auto_shutdown)");
        return config;
    }
    config.auto_shutdown = data[offset++] != 0;
    
    ESP_LOGI(TAG, "Decoded temperature config: warning=%.1f°C, critical=%.1f°C, auto_shutdown=%s", 
             config.warning_temp, config.critical_temp, config.auto_shutdown ? "true" : "false");
    
    return config;
}

SimpleLightingConfig CommunicationService::decodeLightingConfigSimple(const uint8_t* data, size_t length) {
    SimpleLightingConfig config = {};
    
    if (length < 1) {
        ESP_LOGW(TAG, "Lighting config data too short: %zu bytes", length);
        return config;
    }
    
    size_t offset = 0;
    
    // Mode
    if (offset >= length) {
        ESP_LOGW(TAG, "Lighting config data incomplete (mode)");
        return config;
    }
    config.mode = data[offset++];
    
    // RGB components
    if (offset + 3 > length) {
        ESP_LOGW(TAG, "Lighting config data incomplete (RGB)");
        return config;
    }
    config.red = data[offset++];
    config.green = data[offset++];
    config.blue = data[offset++];
    
    // Brightness and animation speed
    if (offset + 2 > length) {
        ESP_LOGW(TAG, "Lighting config data incomplete (brightness/speed)");
        return config;
    }
    config.brightness = data[offset++];
    config.animation_speed = data[offset++];
    
    ESP_LOGI(TAG, "Decoded lighting config: mode=%d, RGB=(%d,%d,%d), brightness=%d%%, speed=%d%%", 
             config.mode, config.red, config.green, config.blue, 
             config.brightness, config.animation_speed);
    
    return config;
}