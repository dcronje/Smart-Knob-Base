#include "angle_sensor_service.h"
#include "constants.h"
#include "esp_log.h"
#include "driver/i2c.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "freertos/semphr.h"
#include "../libraries/mt6701/mt6701.h"

static const char *TAG = "AngleSensorService";

// Global angle sensor service instance
static MT6701* angleSensor = nullptr;
static bool angleSensorServiceInitializedFlag = false;
static SemaphoreHandle_t angleSensorMutex = nullptr;
static float currentAngle = 0.0f;
static uint16_t currentRawPosition = 0;
static bool sensorError = false;
static float lastLoggedAngle = -1.0f;  // Track last logged angle for change detection

// Angle sensor service task
void angleSensorServiceTask(void* params) {
    ESP_LOGI(TAG, "Angle sensor service task started on core %d", xPortGetCoreID());
    
    // Initialize SPI for angle sensor
    esp_err_t ret = initAngleSensorSPI();
    if (ret != ESP_OK) {
        ESP_LOGE(TAG, "Failed to initialize SPI for angle sensor: %s", esp_err_to_name(ret));
        vTaskDelete(nullptr);
        return;
    }
    
    // Create angle sensor instance
    angleSensor = new MT6701(SPI3_HOST, MT6701_CS_GPIO, MT6701_CLK_GPIO, MT6701_DATA_GPIO);
    if (!angleSensor) {
        ESP_LOGE(TAG, "Failed to create angle sensor instance");
        vTaskDelete(nullptr);
        return;
    }
    
    // Initialize angle sensor
    ret = angleSensor->initialize();
    if (ret != ESP_OK) {
        ESP_LOGE(TAG, "Failed to initialize angle sensor: %s", esp_err_to_name(ret));
        delete angleSensor;
        angleSensor = nullptr;
        vTaskDelete(nullptr);
        return;
    }
    
    // Create angle sensor mutex
    angleSensorMutex = xSemaphoreCreateMutex();
    if (!angleSensorMutex) {
        ESP_LOGE(TAG, "Failed to create angle sensor mutex");
        delete angleSensor;
        angleSensor = nullptr;
        vTaskDelete(nullptr);
        return;
    }
    
    // Mark service as initialized
    angleSensorServiceInitializedFlag = true;
    ESP_LOGI(TAG, "Angle sensor service initialized successfully");
    
    // Main sensor reading loop
    while (true) {
        if (xSemaphoreTake(angleSensorMutex, pdMS_TO_TICKS(10)) == pdTRUE) {
            // Read raw angle data
            uint16_t raw_angle;
            ret = readAngleSensorData(&raw_angle);
            
            if (ret == ESP_OK) {
                currentRawPosition = raw_angle;
                currentAngle = convertRawToAngle(raw_angle);
                sensorError = false;
                
                // Only log if angle has changed by 1 degree or more
                float angleDiff = std::abs(currentAngle - lastLoggedAngle);
                if (angleDiff >= 1.0f) {
                    ESP_LOGI(TAG, "Angle: %.2f°, Raw: %d (Δ: %.1f°)", currentAngle, raw_angle, angleDiff);
                    lastLoggedAngle = currentAngle;
                }
            } else {
                sensorError = true;
                ESP_LOGW(TAG, "Failed to read angle sensor data: %s", esp_err_to_name(ret));
            }
            
            xSemaphoreGive(angleSensorMutex);
        }
        
        vTaskDelay(pdMS_TO_TICKS(10)); // 100Hz update rate
    }
}

// Cleanup angle sensor service
void cleanupAngleSensorService() {
    if (angleSensorMutex) {
        xSemaphoreTake(angleSensorMutex, portMAX_DELAY);
    }
    
    if (angleSensor) {
        delete angleSensor;
        angleSensor = nullptr;
    }
    
    if (angleSensorMutex) {
        xSemaphoreGive(angleSensorMutex);
        vSemaphoreDelete(angleSensorMutex);
        angleSensorMutex = nullptr;
    }
    
    angleSensorServiceInitializedFlag = false;
    ESP_LOGI(TAG, "Angle sensor service cleaned up");
}

// Service interface functions
bool isAngleSensorServiceInitialized() {
    return angleSensorServiceInitializedFlag;
}

float getCurrentAngle() {
    float angle = 0.0f;
    
    if (angleSensorMutex && xSemaphoreTake(angleSensorMutex, pdMS_TO_TICKS(10)) == pdTRUE) {
        angle = currentAngle;
        xSemaphoreGive(angleSensorMutex);
    }
    
    return angle;
}

uint16_t getCurrentRawPosition() {
    uint16_t raw = 0;
    
    if (angleSensorMutex && xSemaphoreTake(angleSensorMutex, pdMS_TO_TICKS(10)) == pdTRUE) {
        raw = currentRawPosition;
        xSemaphoreGive(angleSensorMutex);
    }
    
    return raw;
}

bool getAngleSensorError() {
    bool error = true;
    
    if (angleSensorMutex && xSemaphoreTake(angleSensorMutex, pdMS_TO_TICKS(10)) == pdTRUE) {
        error = sensorError;
        xSemaphoreGive(angleSensorMutex);
    }
    
    return error;
}

// ESP32-S3 specific functions
esp_err_t initAngleSensorSPI() {
    ESP_LOGI(TAG, "Initializing SPI for angle sensor");
    
    // Configure SPI bus
    spi_bus_config_t bus_config = {};
    bus_config.miso_io_num = MT6701_DATA_GPIO;    // Data input from sensor
    bus_config.mosi_io_num = -1;                   // Not used for read-only sensor
    bus_config.sclk_io_num = MT6701_CLK_GPIO;     // Clock
    bus_config.quadwp_io_num = -1;                 // Not used
    bus_config.quadhd_io_num = -1;                 // Not used
    bus_config.max_transfer_sz = 1000;             // Max transfer size (Scott's value)
    

    
    esp_err_t ret = spi_bus_initialize(SPI3_HOST, &bus_config, SPI_DMA_CH_AUTO);
    if (ret != ESP_OK) {
        ESP_LOGE(TAG, "Failed to initialize SPI3 bus: %s", esp_err_to_name(ret));
        return ret;
    }
    
    ESP_LOGI(TAG, "SPI3 initialized successfully");
    return ESP_OK;
}

esp_err_t readAngleSensorData(uint16_t* raw_angle) {
    if (!angleSensor) {
        return ESP_ERR_INVALID_STATE;
    }
    
    return angleSensor->readAngle(raw_angle);
}

float convertRawToAngle(uint16_t raw_value) {
    // MT6701 provides 14-bit resolution (0-16383)
    // Convert to degrees (0-360)
    return (float)raw_value * 360.0f / 16384.0f;
} 