#include "motor_monitor_service.h"
#include <cmath>
// Read the motor driver fault pin
static inline bool read_fault_gpio_level() {
    int level = gpio_get_level((gpio_num_t)MOTOR_FAULT_GPIO);
    // TMC6300 DIAG is active-high: HIGH means FAULT active
    return level == 1;
}


// Temporary alias to complete rename of implementation symbols
#define TemperatureMonitorService MotorMonitorService
bool MotorMonitorService::readFaultPin() {
    return read_fault_gpio_level();
}

static const char* TAG = "MotorMonitor";

esp_err_t MotorMonitorService::initialize() {
    if (initialized_) {
        ESP_LOGW(TAG, "Temperature monitor already initialized");
        return ESP_OK;
    }

    ESP_LOGI(TAG, "Initializing temperature monitor service...");

    // Create temperature queue for communication with motor task
    temperature_queue_ = xQueueCreate(5, sizeof(TemperatureData));
    if (!temperature_queue_) {
        ESP_LOGE(TAG, "Failed to create temperature queue");
        return ESP_ERR_NO_MEM;
    }

    // Initialize temperature sensor
    esp_err_t ret = initializeTemperatureSensor();
    if (ret != ESP_OK) {
        ESP_LOGW(TAG, "Temperature sensor initialization failed, continuing without sensor");
        // Don't return error - we can still run without temperature sensor
    } else {
        ESP_LOGI(TAG, "Temperature sensor initialized successfully on GPIO %d", BOARD_PINS.temp_motor);
    }

    initialized_ = true;
    ESP_LOGI(TAG, "Temperature monitor service initialized");
    return ESP_OK;
}

esp_err_t MotorMonitorService::startService() {
    return start(5, 1);  // Default priority 5, core 1
}

esp_err_t MotorMonitorService::stopService() {
    stop();
    return ESP_OK;
}

bool MotorMonitorService::isReady() const {
    return initialized_ && running_;
}

const char* MotorMonitorService::getServiceName() const {
    return "MotorMonitor";
}

esp_err_t MotorMonitorService::start(UBaseType_t task_prio, BaseType_t core) {
    if (!initialized_) {
        ESP_LOGE(TAG, "Temperature monitor not initialized");
        return ESP_ERR_INVALID_STATE;
    }

    if (running_) {
        ESP_LOGW(TAG, "Temperature monitor already running");
        return ESP_OK;
    }

    ESP_LOGI(TAG, "Starting temperature monitor task on core %d with priority %d", core, task_prio);

    BaseType_t ret = xTaskCreatePinnedToCore(
        task_trampoline,
        "temp_monitor",
        4096,  // Stack size
        this,
        task_prio,
        &th_,
        core
    );

    if (ret != pdPASS) {
        ESP_LOGE(TAG, "Failed to create temperature monitor task");
        return ESP_ERR_NO_MEM;
    }

    running_ = true;
    ESP_LOGI(TAG, "Temperature monitor task started");
    return ESP_OK;
}

void MotorMonitorService::stop() {
    if (!running_) return;

    ESP_LOGI(TAG, "Stopping temperature monitor service...");

    if (th_) {
        vTaskDelete(th_);
        th_ = nullptr;
    }

    // Clean up temperature sensor
    if (ds18b20_handle_) {
        ds18b20_del_device(ds18b20_handle_);
        ds18b20_handle_ = nullptr;
        ESP_LOGI(TAG, "DS18B20 device cleaned up");
    }

    if (onewire_handle_) {
        onewire_bus_del(onewire_handle_);
        onewire_handle_ = nullptr;
        ESP_LOGI(TAG, "OneWire bus cleaned up");
    }

    // Clean up queue
    if (temperature_queue_) {
        vQueueDelete(temperature_queue_);
        temperature_queue_ = nullptr;
        ESP_LOGI(TAG, "Temperature queue cleaned up");
    }

    running_ = false;
    initialized_ = false;
    ESP_LOGI(TAG, "Temperature monitor service stopped");
}

void MotorMonitorService::task() {
    ESP_LOGI(TAG, "Temperature monitor task running on core %d", xPortGetCoreID());

    TickType_t lastWakeTime = xTaskGetTickCount();
    const TickType_t frequency = pdMS_TO_TICKS(cfg_.check_interval_ms);

    while (running_) {
        // Read temperature
        float temperature = readTemperature();
        
        // Determine status
        TemperatureStatus status = determineStatus(temperature);
        
        // Update current state
        current_temperature_ = temperature;
        current_status_ = status;
        
        // Send update to motor task
        sendTemperatureUpdate(temperature, status);
        
        // Generate temperature change event only if temperature changed by at least 0.1°C
        static float last_reported_temperature = 0.0f;
        static TemperatureStatus last_reported_status = TEMP_NORMAL;
        
        float temp_diff = fabsf(temperature - last_reported_temperature);
        bool status_changed = (status != last_reported_status);
        
        if ((temp_diff >= 0.1f || status_changed) && temperature_change_callback_) {
            temperature_change_callback_(temperature, status);
            last_reported_temperature = temperature;
            last_reported_status = status;
        }
        
        // Log temperature periodically
        // ESP_LOGI(TAG, "Temperature: %.1f°C, Status: %d", temperature, status);
        
        // Fault pin polling (edge-triggered logging)
        static bool lastFaultActive = false;
        bool faultActive = read_fault_gpio_level();
        if (faultActive != lastFaultActive) {
            if (faultActive) {
                ESP_LOGW(TAG, "Driver fault pin ACTIVE (IO%d)", MOTOR_FAULT_GPIO);
            } else {
                ESP_LOGI(TAG, "Driver fault pin cleared (IO%d)", MOTOR_FAULT_GPIO);
            }
            lastFaultActive = faultActive;
        }

        // Wait for next check
        vTaskDelayUntil(&lastWakeTime, frequency);
    }

    ESP_LOGI(TAG, "Temperature monitor task stopped");
}

esp_err_t MotorMonitorService::initializeTemperatureSensor() {
    // Configure OneWire bus
    onewire_bus_config_t bus_config = {
        .bus_gpio_num = BOARD_PINS.temp_motor,
        .flags = {
            .en_pull_up = true,
        }
    };
    
    // Configure RMT backend
    onewire_bus_rmt_config_t rmt_config = {
        .max_rx_bytes = 10,  // 1byte ROM command + 8byte ROM number + 1byte device command
    };
    
    esp_err_t ret = onewire_new_bus_rmt(&bus_config, &rmt_config, &onewire_handle_);
    if (ret != ESP_OK) {
        ESP_LOGE(TAG, "Failed to create OneWire bus: %s", esp_err_to_name(ret));
        return ret;
    }
    
    // Search for DS18B20 device
    onewire_device_iter_handle_t iter = NULL;
    onewire_device_t next_onewire_device;
    esp_err_t search_result = ESP_OK;
    bool found = false;
    
    // Create device iterator for searching
    ret = onewire_new_device_iter(onewire_handle_, &iter);
    if (ret != ESP_OK) {
        ESP_LOGE(TAG, "Failed to create device iterator: %s", esp_err_to_name(ret));
        return ret;
    }
    
    ESP_LOGI(TAG, "Searching for DS18B20 devices on GPIO %d...", BOARD_PINS.temp_motor);
    
    do {
        search_result = onewire_device_iter_get_next(iter, &next_onewire_device);
        if (search_result == ESP_OK) {
            // Check if the device is a DS18B20
            ds18b20_config_t ds_cfg = {};
            if (ds18b20_new_device(&next_onewire_device, &ds_cfg, &ds18b20_handle_) == ESP_OK) {
                ESP_LOGI(TAG, "Found DS18B20 device, address: %016llX", next_onewire_device.address);
                found = true;
                break;
            } else {
                ESP_LOGI(TAG, "Found unknown device, address: %016llX", next_onewire_device.address);
            }
        }
    } while (search_result != ESP_ERR_NOT_FOUND);
    
    onewire_del_device_iter(iter);
    
    if (!found) {
        ESP_LOGW(TAG, "No DS18B20 device found on GPIO %d", BOARD_PINS.temp_motor);
        return ESP_ERR_NOT_FOUND;
    }
    
    ESP_LOGI(TAG, "DS18B20 temperature sensor initialized successfully");
    return ESP_OK;
}

float MotorMonitorService::readTemperature() {
    if (!ds18b20_handle_) {
        return 25.0f;  // Return safe default if sensor not initialized
    }
    
    float temperature = 0.0f;
    esp_err_t ret;
    
    // Trigger temperature conversion
    ret = ds18b20_trigger_temperature_conversion(ds18b20_handle_);
    if (ret != ESP_OK) {
        ESP_LOGE(TAG, "Failed to trigger temperature conversion: %s", esp_err_to_name(ret));
        return 25.0f;  // Return safe default
    }
    
    // Wait for conversion (750ms for 12-bit resolution)
    vTaskDelay(pdMS_TO_TICKS(750));
    
    // Read temperature
    ret = ds18b20_get_temperature(ds18b20_handle_, &temperature);
    if (ret != ESP_OK) {
        ESP_LOGE(TAG, "Failed to read temperature: %s", esp_err_to_name(ret));
        return 25.0f;  // Return safe default
    }
    
    return temperature;
}

TemperatureStatus MotorMonitorService::determineStatus(float temperature) {
    TemperatureStatus new_status;
    
    // Check for critical temperature
    if (temperature >= cfg_.critical_threshold) {
        was_critical_ = true;
        new_status = TEMP_CRITICAL;
    }
    // Check for warning temperature
    else if (temperature >= cfg_.warning_threshold) {
        new_status = TEMP_WARNING;
    }
    // Check for cooldown (if we were previously critical)
    else if (was_critical_ && temperature <= cfg_.cooldown_threshold) {
        was_critical_ = false;
        new_status = TEMP_COOLDOWN;
    }
    // Normal temperature
    else {
        new_status = TEMP_NORMAL;
    }
    
    // Debug: Log status changes
    static TemperatureStatus last_status = TEMP_NORMAL;
    if (new_status != last_status) {
        ESP_LOGI(TAG, "Temp status change: %d -> %d (%.1f°C, was_critical: %s)", 
                 last_status, new_status, temperature, was_critical_ ? "true" : "false");
        last_status = new_status;
    }
    
    return new_status;
}

void MotorMonitorService::sendTemperatureUpdate(float temperature, TemperatureStatus status) {
    if (!temperature_queue_) {
        return;
    }
    
    TemperatureData data = {
        .temperature = temperature,
        .status = status,
        .timestamp = static_cast<uint32_t>(esp_timer_get_time() / 1000)  // Convert to milliseconds
    };
    
    // Send to queue (non-blocking)
    if (xQueueSend(temperature_queue_, &data, 0) != pdTRUE) {
        ESP_LOGW(TAG, "Temperature queue full, dropping update");
    }
}

void MotorMonitorService::setConfig(const Config& cfg) {
    cfg_ = cfg;
    ESP_LOGI(TAG, "Temperature monitor config updated: warning=%.1f°C, critical=%.1f°C, cooldown=%.1f°C",
             cfg_.warning_threshold, cfg_.critical_threshold, cfg_.cooldown_threshold);
}

void MotorMonitorService::setTemperatureChangeCallback(TemperatureChangeCallback callback) {
    temperature_change_callback_ = callback;
}

bool MotorMonitorService::setTemperatureConfig(TemperatureConfig config) {
    ESP_LOGI(TAG, "setTemperatureConfig called with warning=%.1f°C, critical=%.1f°C", 
             config.warningTemp, config.criticalTemp);
    
    // ===== VALIDATION PHASE =====
    // Validate all inputs before setting any values
    
    // Validate warning temperature (must be reasonable range)
    if (config.warningTemp < 0.0f || config.warningTemp > 100.0f) {
        ESP_LOGE(TAG, "Invalid warning temperature: %.1f°C (must be 0.0-100.0)", config.warningTemp);
        return false;
    }
    
    // Validate critical temperature (must be reasonable range and > warning)
    if (config.criticalTemp < 0.0f || config.criticalTemp > 100.0f) {
        ESP_LOGE(TAG, "Invalid critical temperature: %.1f°C (must be 0.0-100.0)", config.criticalTemp);
        return false;
    }
    
    if (config.criticalTemp <= config.warningTemp) {
        ESP_LOGE(TAG, "Critical temperature (%.1f°C) must be greater than warning temperature (%.1f°C)", 
                 config.criticalTemp, config.warningTemp);
        return false;
    }
    
    // ===== APPLICATION PHASE =====
    // All validation passed, now apply the values
    
    ESP_LOGI(TAG, "Applying temperature configuration:");
    ESP_LOGI(TAG, "  Warning Temperature: %.1f°C", config.warningTemp);
    ESP_LOGI(TAG, "  Critical Temperature: %.1f°C", config.criticalTemp);
    ESP_LOGI(TAG, "  Auto Shutdown: %s", config.autoShutdown ? "enabled" : "disabled");
    
    // Apply temperature configuration
    configWarningTemp_ = config.warningTemp;
    configCriticalTemp_ = config.criticalTemp;
    configAutoShutdown_ = config.autoShutdown;
    
    // Update the service config to use the new thresholds
    cfg_.warning_threshold = configWarningTemp_;
    cfg_.critical_threshold = configCriticalTemp_;
    // Note: cooldown threshold is typically fixed at a reasonable value below warning
    
    ESP_LOGI(TAG, "Temperature configuration applied successfully - returning true");
    return true;
}

TemperatureConfig MotorMonitorService::getCurrentTemperatureConfig() const {
    TemperatureConfig currentTempConfig = {
        .warningTemp = configWarningTemp_,
        .criticalTemp = configCriticalTemp_,
        .autoShutdown = configAutoShutdown_
    };
    return currentTempConfig;
}
