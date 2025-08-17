#include "angle_sensor_service.h"
#include "constants.h"

#include "driver/spi_master.h"
#include "freertos/semphr.h"
#include "app/libraries/mt6701/mt6701.h"
#include <cmath>  // ✅ add this

static const char *TAG = "AngleSensorService";

// Instance
static MT6701* angleSensor = nullptr;
static bool angleSensorServiceInitializedFlag = false;
static SemaphoreHandle_t angleSensorMutex = nullptr;
static float currentAngle = 0.0f;
static uint16_t currentRawPosition = 0;
static bool sensorError = false;
static float lastLoggedAngle = -1000.0f;  // force initial log

void angleSensorServiceTask(void* params) {
    ESP_LOGI(TAG, "Starting on core %d", xPortGetCoreID());

    if (initAngleSensorSPI() != ESP_OK) {
        ESP_LOGE(TAG, "SPI init failed");
        vTaskDelete(nullptr);
        return;
    }

    angleSensor = new MT6701(SPI3_HOST, MT6701_CS_GPIO, MT6701_CLK_GPIO, MT6701_DATA_GPIO);
    if (!angleSensor) {
        ESP_LOGE(TAG, "Failed to allocate MT6701");
        vTaskDelete(nullptr);
        return;
    }

    esp_err_t ret = angleSensor->initialize();
    if (ret != ESP_OK) {
        ESP_LOGE(TAG, "MT6701 init failed: %s", esp_err_to_name(ret));
        delete angleSensor;
        angleSensor = nullptr;
        vTaskDelete(nullptr);
        return;
    }

    angleSensorMutex = xSemaphoreCreateMutex();
    if (!angleSensorMutex) {
        ESP_LOGE(TAG, "Mutex alloc failed");
        delete angleSensor;
        angleSensor = nullptr;
        vTaskDelete(nullptr);
        return;
    }

    angleSensorServiceInitializedFlag = true;
    ESP_LOGI(TAG, "Initialized");

    const TickType_t period = pdMS_TO_TICKS(10);
    while (true) {
        if (xSemaphoreTake(angleSensorMutex, pdMS_TO_TICKS(5)) == pdTRUE) {
            uint16_t raw;
            ret = readAngleSensorData(&raw);
            if (ret == ESP_OK) {
                currentRawPosition = raw;
                currentAngle = convertRawToAngle(raw);
                sensorError = false;

                // ✅ use std::fabs (overloads for float)
                float diff = std::fabs(currentAngle - lastLoggedAngle);
                if (diff >= 1.0f) {
                    ESP_LOGI(TAG, "Angle: %.2f°, Raw: %u (Δ: %.1f°)", currentAngle, raw, diff);
                    lastLoggedAngle = currentAngle;
                }
            } else {
                sensorError = true;
                ESP_LOGW(TAG, "Read failed: %s", esp_err_to_name(ret));
            }
            xSemaphoreGive(angleSensorMutex);
        }
        vTaskDelay(period);
    }
}

void cleanupAngleSensorService() {
    if (angleSensorMutex) xSemaphoreTake(angleSensorMutex, portMAX_DELAY);
    delete angleSensor; angleSensor = nullptr;
    if (angleSensorMutex) { xSemaphoreGive(angleSensorMutex); vSemaphoreDelete(angleSensorMutex); angleSensorMutex = nullptr; }
    angleSensorServiceInitializedFlag = false;
    ESP_LOGI(TAG, "Cleaned up");
}

bool isAngleSensorServiceInitialized() { return angleSensorServiceInitializedFlag; }

float getCurrentAngle() {
    float a = 0.0f;
    if (angleSensorMutex && xSemaphoreTake(angleSensorMutex, pdMS_TO_TICKS(5)) == pdTRUE) {
        a = currentAngle;
        xSemaphoreGive(angleSensorMutex);
    }
    return a;
}

uint16_t getCurrentRawPosition() {
    uint16_t r = 0;
    if (angleSensorMutex && xSemaphoreTake(angleSensorMutex, pdMS_TO_TICKS(5)) == pdTRUE) {
        r = currentRawPosition;
        xSemaphoreGive(angleSensorMutex);
    }
    return r;
}

bool getAngleSensorError() {
    bool e = true;
    if (angleSensorMutex && xSemaphoreTake(angleSensorMutex, pdMS_TO_TICKS(5)) == pdTRUE) {
        e = sensorError;
        xSemaphoreGive(angleSensorMutex);
    }
    return e;
}

esp_err_t initAngleSensorSPI() {
    ESP_LOGI(TAG, "SPI3 init…");
    spi_bus_config_t bus{};
    bus.miso_io_num     = MT6701_DATA_GPIO;
    bus.mosi_io_num     = -1; // read-only
    bus.sclk_io_num     = MT6701_CLK_GPIO;
    bus.quadwp_io_num   = -1;
    bus.quadhd_io_num   = -1;
    bus.max_transfer_sz = 64;
    return spi_bus_initialize(SPI3_HOST, &bus, SPI_DMA_CH_AUTO);
}

esp_err_t readAngleSensorData(uint16_t* raw_angle) {
    if (!angleSensor) return ESP_ERR_INVALID_STATE;
    return angleSensor->readAngle(raw_angle);
}

float convertRawToAngle(uint16_t raw_value) {
    // 14-bit -> degrees
    return (float)raw_value * 360.0f / 16384.0f;
}
