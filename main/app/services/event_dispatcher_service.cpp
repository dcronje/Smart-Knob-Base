#include "event_dispatcher_service.h"

// Static instance pointer
EventDispatcherService* EventDispatcherService::instance_ = nullptr;

EventDispatcherService::EventDispatcherService(UartCommunicationService* uart_service,
                                              SimpleFOCMotorService* motor_service,
                                              TemperatureMonitorService* temp_service)
    : uart_service_(uart_service), motor_service_(motor_service), temp_service_(temp_service) {
    ESP_LOGI(TAG, "🔧 EventDispatcherService constructor called");
    ESP_LOGI(TAG, "🔧 UART service: %p", uart_service_);
    ESP_LOGI(TAG, "🔧 Motor service: %p", motor_service_);
    ESP_LOGI(TAG, "🔧 Temp service: %p", temp_service_);
    instance_ = this;
    ESP_LOGI(TAG, "🔧 Instance set to: %p", instance_);
}

esp_err_t EventDispatcherService::initialize() {
    ESP_LOGI(TAG, "Initializing event dispatcher service");
    
    if (!uart_service_ || !motor_service_ || !temp_service_) {
        ESP_LOGE(TAG, "Missing required services");
        return ESP_ERR_INVALID_ARG;
    }
    
    setupCallbacks();
    
    ESP_LOGI(TAG, "Event dispatcher service initialized");
    return ESP_OK;
}

esp_err_t EventDispatcherService::startService() {
    // Event dispatcher doesn't need a separate task - it just sets up callbacks
    ESP_LOGI(TAG, "Event dispatcher service started");
    return ESP_OK;
}

esp_err_t EventDispatcherService::stopService() {
    // Event dispatcher doesn't need cleanup - it just manages callbacks
    ESP_LOGI(TAG, "Event dispatcher service stopped");
    return ESP_OK;
}

bool EventDispatcherService::isReady() const {
    return uart_service_ && motor_service_ && temp_service_;
}

const char* EventDispatcherService::getServiceName() const {
    return "EventDispatcher";
}

void EventDispatcherService::setupCallbacks() {
    // Set up motor service callbacks
    motor_service_->setAngleChangeCallback(onAngleChange);
    motor_service_->setDetentReachedCallback(onDetentReached);
    motor_service_->setSnapPointReachedCallback(onSnapPointReached);
    motor_service_->setEndStopReachedCallback(onEndStopReached);
    
    // Set up temperature service callback
    temp_service_->setTemperatureChangeCallback(onTemperatureChange);
    
    ESP_LOGI(TAG, "Event callbacks set up");
}

EventDispatcherService* EventDispatcherService::getInstance() {
    return instance_;
}

// Motor event handlers
void EventDispatcherService::onAngleChange(float angle, float global_angle, int32_t item_index, 
                                          int32_t prev_item_index, int32_t rotation_direction, float angle_past_item) {
    EventDispatcherService* instance = getInstance();
    if (!instance || !instance->uart_service_ || !instance->motor_service_) return;
    
    // Adaptive throttling for angle change events
    static uint32_t last_angle_event_time = 0;
    static uint32_t event_count = 0;
    static uint32_t throttle_window_start = 0;
    uint32_t current_time = esp_timer_get_time() / 1000; // Convert to milliseconds
    
    // Reset counter every 1000ms
    if (current_time - throttle_window_start > 1000) {
        throttle_window_start = current_time;
        event_count = 0;
    }
    
    // Adaptive throttling: more restrictive as frequency increases
    uint32_t min_interval = 20; // Base interval: 20ms (50 events/sec max)
    if (event_count > 30) {
        min_interval = 50; // Reduce to 20 events/sec if we're sending too many
    } else if (event_count > 20) {
        min_interval = 33; // Reduce to 30 events/sec
    }
    
    if (current_time - last_angle_event_time < min_interval) {
        return;
    }
    
    last_angle_event_time = current_time;
    event_count++;
    
    // Payload: [id_len][id_bytes...][event struct]
    const std::string cfgId = instance->motor_service_->getCurrentConfigId();
    const uint8_t id_len = static_cast<uint8_t>(std::min<size_t>(cfgId.size(), 32));
    struct __attribute__((packed)) AngleEventPayload {
        float angle;
        float global_angle;
        int32_t item_index;
        int32_t prev_item_index;
        int32_t rotation_direction;
        float angle_past_item;
    } event_data = {angle, global_angle, item_index, prev_item_index, rotation_direction, angle_past_item};
    uint8_t buffer[1 + 32 + sizeof(event_data)];
    size_t offset = 0;
    buffer[offset++] = id_len;
    if (id_len > 0) {
        memcpy(&buffer[offset], cfgId.data(), id_len);
        offset += id_len;
    }
    memcpy(&buffer[offset], &event_data, sizeof(event_data));
    offset += sizeof(event_data);
    instance->uart_service_->sendSimpleEventWithPriority(MSG_TYPE_ANGLE_CHANGE_EVENT, buffer, offset);
}

void EventDispatcherService::onDetentReached(float angle, float global_angle, int32_t item_index, 
                                            int32_t prev_item_index, int32_t rotation_direction, float angle_past_item) {
    EventDispatcherService* instance = getInstance();
    if (!instance || !instance->uart_service_ || !instance->motor_service_) return;
    
    // Payload: [id_len][id_bytes...][event struct]
    const std::string cfgId = instance->motor_service_->getCurrentConfigId();
    const uint8_t id_len = static_cast<uint8_t>(std::min<size_t>(cfgId.size(), 32));
    struct __attribute__((packed)) DetentEventPayload {
        float angle;
        float global_angle;
        int32_t item_index;
        int32_t prev_item_index;
        int32_t rotation_direction;
        float angle_past_item;
    } event_data = {angle, global_angle, item_index, prev_item_index, rotation_direction, angle_past_item};
    uint8_t buffer[1 + 32 + sizeof(event_data)];
    size_t offset = 0;
    buffer[offset++] = id_len;
    if (id_len > 0) {
        memcpy(&buffer[offset], cfgId.data(), id_len);
        offset += id_len;
    }
    memcpy(&buffer[offset], &event_data, sizeof(event_data));
    offset += sizeof(event_data);
    instance->uart_service_->sendSimpleEventWithPriority(MSG_TYPE_DETENT_REACHED_EVENT, buffer, offset);
}

void EventDispatcherService::onSnapPointReached(float angle, float global_angle, int32_t item_index, 
                                              int32_t prev_item_index, int32_t rotation_direction, float angle_past_item) {
    EventDispatcherService* instance = getInstance();
    if (!instance || !instance->uart_service_ || !instance->motor_service_) return;
    
    // Payload: [id_len][id_bytes...][event struct]
    const std::string cfgId = instance->motor_service_->getCurrentConfigId();
    const uint8_t id_len = static_cast<uint8_t>(std::min<size_t>(cfgId.size(), 32));
    struct __attribute__((packed)) SnapEventPayload {
        float angle;
        float global_angle;
        int32_t item_index;
        int32_t prev_item_index;
        int32_t rotation_direction;
        float angle_past_item;
    } event_data = {angle, global_angle, item_index, prev_item_index, rotation_direction, angle_past_item};
    uint8_t buffer[1 + 32 + sizeof(event_data)];
    size_t offset = 0;
    buffer[offset++] = id_len;
    if (id_len > 0) {
        memcpy(&buffer[offset], cfgId.data(), id_len);
        offset += id_len;
    }
    memcpy(&buffer[offset], &event_data, sizeof(event_data));
    offset += sizeof(event_data);
    instance->uart_service_->sendSimpleEventWithPriority(MSG_TYPE_SNAP_POINT_REACHED_EVENT, buffer, offset);
}

void EventDispatcherService::onEndStopReached(float angle, float global_angle, int32_t item_index, 
                                            int32_t prev_item_index, int32_t rotation_direction, float angle_past_item) {
    EventDispatcherService* instance = getInstance();
    if (!instance || !instance->uart_service_ || !instance->motor_service_) return;
    
    // Payload: [id_len][id_bytes...][event struct]
    const std::string cfgId = instance->motor_service_->getCurrentConfigId();
    const uint8_t id_len = static_cast<uint8_t>(std::min<size_t>(cfgId.size(), 32));
    struct __attribute__((packed)) EndStopEventPayload {
        float angle;
        float global_angle;
        int32_t item_index;
        int32_t prev_item_index;
        int32_t rotation_direction;
        float angle_past_item;
    } event_data = {angle, global_angle, item_index, prev_item_index, rotation_direction, angle_past_item};
    uint8_t buffer[1 + 32 + sizeof(event_data)];
    size_t offset = 0;
    buffer[offset++] = id_len;
    if (id_len > 0) {
        memcpy(&buffer[offset], cfgId.data(), id_len);
        offset += id_len;
    }
    memcpy(&buffer[offset], &event_data, sizeof(event_data));
    offset += sizeof(event_data);
    instance->uart_service_->sendSimpleEventWithPriority(MSG_TYPE_END_STOP_REACHED_EVENT, buffer, offset);
}

// Temperature event handler
void EventDispatcherService::onTemperatureChange(float temperature, TemperatureStatus status) {
    EventDispatcherService* instance = getInstance();
    if (!instance || !instance->uart_service_) return;
    
    // Simple protocol: pack temperature change data
    struct {
        float temperature;
        uint32_t status;
    } event_data = {temperature, static_cast<uint32_t>(status)};
    
    instance->uart_service_->sendSimpleEventWithPriority(MSG_TYPE_TEMPERATURE_CHANGE_EVENT, &event_data, sizeof(event_data));
}

// Motor calibration and sensor test event methods
void EventDispatcherService::sendMotorCalibrationEvent(uint32_t state, uint32_t progress, const char* error_message) {
    ESP_LOGI(TAG, "🔧 sendMotorCalibrationEvent called: state=%d, progress=%d", state, progress);
    
    EventDispatcherService* instance = getInstance();
    ESP_LOGI(TAG, "🔧 EventDispatcherService instance: %p", instance);
    
    if (!instance) {
        ESP_LOGE(TAG, "❌ EventDispatcherService instance is null!");
        return;
    }
    
    ESP_LOGI(TAG, "🔧 UART service: %p", instance->uart_service_);
    if (!instance->uart_service_) {
        ESP_LOGE(TAG, "❌ UART service is null!");
        return;
    }
    
    // Simple protocol: pack motor calibration data
    struct {
        uint32_t state;
        uint32_t progress;
    } event_data = {state, progress};
    
    ESP_LOGI(TAG, "📤 Sending MotorCalibrationEvent: state=%d, progress=%d", state, progress);
    instance->uart_service_->sendSimpleEvent(MSG_TYPE_MOTOR_CALIBRATION_EVENT, &event_data, sizeof(event_data));
}

void EventDispatcherService::sendSensorTestEvent(uint32_t state, bool sensor_working, const char* error_message) {
    ESP_LOGI(TAG, "🧪 sendSensorTestEvent called: state=%d, working=%d", state, sensor_working);
    
    EventDispatcherService* instance = getInstance();
    ESP_LOGI(TAG, "🧪 EventDispatcherService instance: %p", instance);
    
    if (!instance) {
        ESP_LOGE(TAG, "❌ EventDispatcherService instance is null!");
        return;
    }
    
    ESP_LOGI(TAG, "🧪 UART service: %p", instance->uart_service_);
    if (!instance->uart_service_) {
        ESP_LOGE(TAG, "❌ UART service is null!");
        return;
    }
    
    // Simple protocol: pack sensor test data
    struct {
        uint32_t state;
        uint8_t sensor_working;
    } event_data = {state, static_cast<uint8_t>(sensor_working ? 1 : 0)};
    
    ESP_LOGI(TAG, "📤 Sending SensorTestEvent: state=%d, working=%d", state, sensor_working);
    instance->uart_service_->sendSimpleEvent(MSG_TYPE_SENSOR_TEST_EVENT, &event_data, sizeof(event_data));
}
