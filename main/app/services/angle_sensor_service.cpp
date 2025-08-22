#include "angle_sensor_service.h"
#include "constants.h"

#include "driver/spi_master.h"
#include "freertos/semphr.h"
#include "app/libraries/mt6701/mt6701.h"
#include "esp_timer.h"
#include <cmath>

static const char *TAG = "AngleSensorService";

static MT6701* angleSensor = nullptr;
static bool angleSensorServiceInitializedFlag = false;
static SemaphoreHandle_t angleSensorMutex = nullptr;

static volatile uint16_t s_raw = 0;
static volatile bool     s_error = false;

static float s_fx = 1.0f, s_fy = 0.0f;
static float s_alpha = 0.15f;
static float s_start_offset = 0.0f;

static float s_theta = 0.0f;
static float s_phi   = 0.0f;
static float s_omega = 0.0f;

static inline float wrap_pi(float x) {
    const float PI = 3.14159265358979323846f;
    while (x <= -PI) x += 2.f*PI;
    while (x >   PI) x -= 2.f*PI;
    return x;
}
static void store_state(uint16_t raw, bool err, float fx, float fy, float theta, float phi, float omega) {
    if (angleSensorMutex) xSemaphoreTake(angleSensorMutex, portMAX_DELAY);
    s_raw   = raw;
    s_error = err;
    s_fx = fx; s_fy = fy;
    s_theta = theta;
    s_phi = phi;
    s_omega = omega;
    if (angleSensorMutex) xSemaphoreGive(angleSensorMutex);
}

bool isAngleSensorServiceInitialized() { return angleSensorServiceInitializedFlag; }

float getCurrentAngle() {
    if (angleSensorMutex) xSemaphoreTake(angleSensorMutex, portMAX_DELAY);
    float th = s_theta + s_start_offset;
    if (angleSensorMutex) xSemaphoreGive(angleSensorMutex);
    if (th < 0) th += 2.0f*(float)M_PI;
    return th * 180.0f/(float)M_PI;
}
uint16_t getCurrentRawPosition() { return s_raw; }
bool getAngleSensorError() { return s_error; }

float getFilteredAngleRad() {
    if (angleSensorMutex) xSemaphoreTake(angleSensorMutex, portMAX_DELAY);
    float th = s_theta + s_start_offset;
    if (angleSensorMutex) xSemaphoreGive(angleSensorMutex);
    if (th < 0) th += 2.0f*(float)M_PI;
    return th;
}
float getUnwrappedAngleRad() {
    if (angleSensorMutex) xSemaphoreTake(angleSensorMutex, portMAX_DELAY);
    float ph = s_phi + s_start_offset;
    if (angleSensorMutex) xSemaphoreGive(angleSensorMutex);
    return ph;
}
float getVelocityRadPerSec() {
    if (angleSensorMutex) xSemaphoreTake(angleSensorMutex, portMAX_DELAY);
    float w = s_omega;
    if (angleSensorMutex) xSemaphoreGive(angleSensorMutex);
    return w;
}
void setAngleFilterAlpha(float a) {
    if (a < 0.f) a = 0.f;
    if (a > 1.f) a = 1.f;
    s_alpha = a;
}
void setAngleStartOffsetRad(float off) { s_start_offset = off; }

esp_err_t initAngleSensorSPI() {
    spi_bus_config_t bus{};
    bus.mosi_io_num     = -1;
    bus.miso_io_num     = MT6701_DATA_GPIO;
    bus.sclk_io_num     = MT6701_CLK_GPIO;
    bus.quadwp_io_num   = -1;
    bus.quadhd_io_num   = -1;
    bus.max_transfer_sz = 64;
    return spi_bus_initialize(MT6701_SPI_HOST, &bus, SPI_DMA_CH_AUTO);
}
esp_err_t readAngleSensorData(uint16_t* raw_angle) {
    if (!angleSensor) return ESP_ERR_INVALID_STATE;
    return angleSensor->readAngle(raw_angle);
}
float convertRawToAngle(uint16_t raw_value) {
    return (float)raw_value * 360.0f / 16384.0f;
}

void angleSensorServiceTask(void* params) {
    ESP_LOGI(TAG, "Starting…");

    angleSensorMutex = xSemaphoreCreateMutex();

    ESP_ERROR_CHECK(initAngleSensorSPI());
    angleSensor = new MT6701(MT6701_SPI_HOST, MT6701_CS_GPIO, MT6701_CLK_GPIO, MT6701_DATA_GPIO);
    ESP_ERROR_CHECK(angleSensor->initialize()); // << fix here

    angleSensorServiceInitializedFlag = true;

    const int   hz = 4000;
    const float dt = 1.0f / (float)hz;
    int64_t next_t = esp_timer_get_time();

    float prev_theta = 0.0f;
    int   turns = 0;
    float omega_f = 0.0f;

    while (true) {
        next_t += (int64_t)(dt * 1e6);

        uint16_t raw = 0;
        bool err = false;
        esp_err_t ret = readAngleSensorData(&raw);
        if (ret != ESP_OK) err = true;

        float theta0 = (float)raw * (2.0f*(float)M_PI / 16384.0f);
        if (theta0 > (float)M_PI) theta0 -= 2.0f*(float)M_PI;

        float cx = cosf(theta0), sy = sinf(theta0);
        float fx = (1.0f - s_alpha) * s_fx + s_alpha * cx;
        float fy = (1.0f - s_alpha) * s_fy + s_alpha * sy;

        float theta = atan2f(fy, fx);
        float d = theta - prev_theta;
        if (d >  (float)M_PI) turns--;
        if (d < -(float)M_PI) turns++;
        prev_theta = theta;

        float phi = theta + (float)turns * 2.0f*(float)M_PI;
        float omega = d / dt;
        omega_f = 0.2f * omega + 0.8f * omega_f;

        store_state(raw, err, fx, fy, theta, phi, omega_f);

        int64_t now = esp_timer_get_time();
        int64_t us  = next_t - now;
        if (us > 0) vTaskDelay(pdMS_TO_TICKS(us/1000));
        else        taskYIELD();
    }
}

void cleanupAngleSensorService() {
    if (angleSensor) { delete angleSensor; angleSensor = nullptr; }
    if (angleSensorMutex) { vSemaphoreDelete(angleSensorMutex); angleSensorMutex = nullptr; }
    angleSensorServiceInitializedFlag = false;
}
