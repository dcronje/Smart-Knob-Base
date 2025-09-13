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
            if (byte == UART_END_BYTE && message_buffer_pos_ >= 5) {
                // Complete message received
                processMessage(message_buffer_, message_buffer_pos_);
                
                // Reset for next message
                in_message_ = false;
                message_buffer_pos_ = 0;
            } else if (byte == UART_END_BYTE) {
                ESP_LOGW(TAG, "Found end byte but message too short (%zu bytes)", message_buffer_pos_);
            }
        }
    }
}

void UartCommunicationService::processMessage(const uint8_t* data, size_t length) {
    // Only log occasionally to reduce noise
    static uint32_t process_count = 0;
    if (++process_count % 20 == 0) {
        ESP_LOGI(TAG, "processMessage called with %zu bytes", length);
    }
    
    if (length < 5) {
        ESP_LOGW(TAG, "Message too short: %zu bytes", length);
        return;
    }
    
    // Verify framing
    if (data[0] != UART_START_BYTE || data[length - 1] != UART_END_BYTE) {
        ESP_LOGW(TAG, "Invalid message framing: start=0x%02X, end=0x%02X", data[0], data[length - 1]);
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
    
    // Extract payload using simple protocol
    uint8_t msg_type = data[1];
    size_t payload_length = data[2];
    const uint8_t* payload = data + 3; // Skip start byte, message type, payload length
    
    // Process message based on simple protocol message type
    switch (msg_type) {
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
            if (haptics_config_callback_) {
                sendCurrentHapticsConfig();
            } else {
                ESP_LOGW(TAG, "Haptics config callback is null - cannot retrieve current config");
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

SimpleHapticsConfig UartCommunicationService::decodeHapticsConfigSimple(const uint8_t* data, size_t length) {
    SimpleHapticsConfig config = {};
    
    if (length < 1) {
        ESP_LOGW(TAG, "Haptics config data too short: %zu bytes", length);
        return config;
    }
    
    size_t offset = 0;
    
    // Config ID length (1 byte)
    uint8_t config_id_len = data[offset++];
    
    if (length < 1 + config_id_len + 20) { // 1 + config_id_len + 5*4 bytes for floats/ints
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
    
    // Strength (4 bytes, little-endian)
    memcpy(&config.strength, data + offset, 4);
    offset += 4;
    
    // First end stop (4 bytes, little-endian)
    memcpy(&config.first_end_stop, data + offset, 4);
    offset += 4;
    
    // Second end stop (4 bytes, little-endian)
    memcpy(&config.second_end_stop, data + offset, 4);
    offset += 4;
    
    ESP_LOGI(TAG, "Decoded haptics config: ID='%s', Angle=%.1f, Detents=%d, Strength=%.1f, EndStops=%.1f,%.1f",
             config.config_id, config.angle, config.detent_count, config.strength, 
             config.first_end_stop, config.second_end_stop);
    
    return config;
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

esp_err_t UartCommunicationService::sendSimpleEvent(uint8_t msgType, const void* data, size_t dataSize) {
    if (!running_) {
        return ESP_ERR_INVALID_STATE;
    }
    
    // Create simple protocol message: [START_BYTE][MSG_TYPE][DATA_LENGTH][DATA...][CHECKSUM][END_BYTE]
    uint8_t message_buffer[UART_MAX_MESSAGE_SIZE];
    size_t pos = 0;
    
    message_buffer[pos++] = UART_START_BYTE;
    message_buffer[pos++] = msgType;
    message_buffer[pos++] = dataSize;
    
    if (dataSize > 0 && data != nullptr) {
        memcpy(message_buffer + pos, data, dataSize);
        pos += dataSize;
    }
    
    // Calculate and add checksum
    uint8_t checksum = calculateChecksum(message_buffer + 1, pos - 1);
    message_buffer[pos++] = checksum;
    
    message_buffer[pos++] = UART_END_BYTE;
    
    return sendMessage(message_buffer, pos);
}


// Set callback functions
void UartCommunicationService::setHapticsConfigCallback(void (*callback)(const SimpleHapticsConfig&)) {
    haptics_config_callback_ = callback;
}

void UartCommunicationService::setLightingConfigCallback(void (*callback)(const void*)) {
    lighting_config_callback_ = callback;
}

void UartCommunicationService::setTemperatureConfigCallback(void (*callback)(const void*)) {
    temperature_config_callback_ = callback;
}

void UartCommunicationService::setHapticEventCallback(void (*callback)(const void*)) {
    haptic_event_callback_ = callback;
}

void UartCommunicationService::setLightEventCallback(void (*callback)(const void*)) {
    light_event_callback_ = callback;
}

void UartCommunicationService::setGetCurrentHapticsCallback(SimpleHapticsConfig (*callback)()) {
    get_current_haptics_callback_ = callback;
}

// Helper function to convert Haptics to SimpleHapticsConfig
SimpleHapticsConfig UartCommunicationService::convertHapticsToSimple(const Haptics& haptics) {
    SimpleHapticsConfig simpleConfig;
    
    // Copy config ID (truncate if too long)
    strncpy(simpleConfig.config_id, haptics.configId.c_str(), sizeof(simpleConfig.config_id) - 1);
    simpleConfig.config_id[sizeof(simpleConfig.config_id) - 1] = '\0';
    
    // Copy other fields
    simpleConfig.angle = haptics.angle;
    simpleConfig.detent_count = haptics.detentCount.value_or(0);
    simpleConfig.strength = haptics.strength.value_or(1.0f);
    simpleConfig.first_end_stop = haptics.firstEndStop.value_or(-1.0f);
    simpleConfig.second_end_stop = haptics.secondEndStop.value_or(-1.0f);
    
    return simpleConfig;
}

esp_err_t UartCommunicationService::sendCurrentHapticsConfig() {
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
            .second_end_stop = -1.0f  // No end stops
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
    return sendSimpleEvent(MSG_TYPE_HAPTICS_CONFIG, configData, offset);
}