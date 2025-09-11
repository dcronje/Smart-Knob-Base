#include "event_dispatcher_service.h"

// Static instance pointer
EventDispatcherService* EventDispatcherService::instance_ = nullptr;

EventDispatcherService::EventDispatcherService(UartCommunicationService* uart_service,
                                              SimpleFOCMotorService* motor_service,
                                              TemperatureMonitorService* temp_service)
    : uart_service_(uart_service), motor_service_(motor_service), temp_service_(temp_service) {
    instance_ = this;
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
    if (!instance || !instance->uart_service_) return;
    
    PB_AngleChangeEvent event = PB_AngleChangeEvent_init_zero;
    event.angle = angle;
    event.global_angle = global_angle;
    event.item_index = item_index;
    event.prev_item_index = prev_item_index;
    event.rotation_direction = rotation_direction;
    event.angle_past_item = angle_past_item;
    
    instance->uart_service_->sendAngleChangeEvent(event);
}

void EventDispatcherService::onDetentReached(float angle, float global_angle, int32_t item_index, 
                                            int32_t prev_item_index, int32_t rotation_direction, float angle_past_item) {
    EventDispatcherService* instance = getInstance();
    if (!instance || !instance->uart_service_) return;
    
    PB_DetentReachedEvent event = PB_DetentReachedEvent_init_zero;
    event.angle = angle;
    event.global_angle = global_angle;
    event.item_index = item_index;
    event.prev_item_index = prev_item_index;
    event.rotation_direction = rotation_direction;
    event.angle_past_item = angle_past_item;
    
    instance->uart_service_->sendDetentReachedEvent(event);
}

void EventDispatcherService::onSnapPointReached(float angle, float global_angle, int32_t item_index, 
                                              int32_t prev_item_index, int32_t rotation_direction, float angle_past_item) {
    EventDispatcherService* instance = getInstance();
    if (!instance || !instance->uart_service_) return;
    
    PB_SnapPointReachedEvent event = PB_SnapPointReachedEvent_init_zero;
    event.angle = angle;
    event.global_angle = global_angle;
    event.item_index = item_index;
    event.prev_item_index = prev_item_index;
    event.rotation_direction = rotation_direction;
    event.angle_past_item = angle_past_item;
    
    instance->uart_service_->sendSnapPointReachedEvent(event);
}

void EventDispatcherService::onEndStopReached(float angle, float global_angle, int32_t item_index, 
                                            int32_t prev_item_index, int32_t rotation_direction, float angle_past_item) {
    EventDispatcherService* instance = getInstance();
    if (!instance || !instance->uart_service_) return;
    
    PB_EndStopReachedEvent event = PB_EndStopReachedEvent_init_zero;
    event.angle = angle;
    event.global_angle = global_angle;
    event.item_index = item_index;
    event.prev_item_index = prev_item_index;
    event.rotation_direction = rotation_direction;
    event.angle_past_item = angle_past_item;
    
    instance->uart_service_->sendEndStopReachedEvent(event);
}

// Temperature event handler
void EventDispatcherService::onTemperatureChange(float temperature, TemperatureStatus status) {
    EventDispatcherService* instance = getInstance();
    if (!instance || !instance->uart_service_) return;
    
    PB_TemperatureChangeEvent event = PB_TemperatureChangeEvent_init_zero;
    event.temperature = temperature;
    event.state = static_cast<uint8_t>(status);
    
    instance->uart_service_->sendTemperatureChangeEvent(event);
}
