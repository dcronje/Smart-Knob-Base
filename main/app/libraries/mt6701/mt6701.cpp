#include "mt6701.h"
#include "esp_log.h"
#include "driver/spi_master.h"
#include "driver/gpio.h"
#include <cstring>
#include <math.h>

#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif

static const char *TAG = "MT6701";

// MT6701 constructor
MT6701::MT6701(spi_host_device_t spi_host, int cs_gpio, int clk_gpio, int data_gpio) {
    spi_host_ = spi_host;
    cs_gpio_ = cs_gpio;
    clk_gpio_ = clk_gpio;
    data_gpio_ = data_gpio;
    spi_device_ = nullptr;
    initialized_ = false;
    last_status_ = 0;
    
    ESP_LOGI(TAG, "MT6701 created with SPI host %d, CS: %d, CLK: %d, DATA: %d", 
              spi_host_, cs_gpio_, clk_gpio_, data_gpio_);
}

// MT6701 destructor
MT6701::~MT6701() {
    ESP_LOGI(TAG, "MT6701 destroyed");
}

// Initialize the sensor
esp_err_t MT6701::initialize() {
    ESP_LOGI(TAG, "Initializing MT6701 magnetic encoder");
    
    // Configure chip select GPIO
    gpio_config_t cs_config = {};
    cs_config.pin_bit_mask = (1ULL << cs_gpio_);
    cs_config.mode = GPIO_MODE_OUTPUT;
    cs_config.pull_up_en = GPIO_PULLUP_DISABLE;
    cs_config.pull_down_en = GPIO_PULLDOWN_DISABLE;
    cs_config.intr_type = GPIO_INTR_DISABLE;
    
    esp_err_t ret = gpio_config(&cs_config);
    if (ret != ESP_OK) {
        ESP_LOGE(TAG, "Failed to configure CS GPIO: %s", esp_err_to_name(ret));
        return ret;
    }
    
    // Set CS high initially
    gpio_set_level((gpio_num_t)cs_gpio_, 1);
    
    // Configure SPI device - based on Scott's working configuration
    spi_device_interface_config_t dev_config = {};
    dev_config.clock_speed_hz = MT6701_SPI_CLOCK_SPEED;
    dev_config.mode = MT6701_SPI_MODE;
    dev_config.spics_io_num = cs_gpio_;
    dev_config.queue_size = MT6701_SPI_QUEUE_SIZE;
    dev_config.cs_ena_pretrans = 4;  // Scott's CS timing
    dev_config.cs_ena_posttrans = 0;
    dev_config.flags = 0;  // Remove HALFDUPLEX flag
    
    ret = spi_bus_add_device(spi_host_, &dev_config, &spi_device_);
    if (ret != ESP_OK) {
        ESP_LOGE(TAG, "Failed to add SPI device: %s", esp_err_to_name(ret));
        return ret;
    }
    
    // For now, skip connection check and status read to avoid initialization issues
    // We'll test basic functionality first
    
    initialized_ = true;
    ESP_LOGI(TAG, "MT6701 initialized successfully (basic mode)");
    return ESP_OK;
}

// Read angle data - using Scott's proven 24-bit transaction method
esp_err_t MT6701::readAngle(uint16_t* raw_angle) {
    if (!initialized_) {
        ESP_LOGE(TAG, "MT6701 not initialized");
        return ESP_ERR_INVALID_STATE;
    }
    
    // Use 24-bit transaction like Scott's implementation
    spi_transaction_t trans = {};
    trans.flags = SPI_TRANS_USE_RXDATA;
    trans.length = 24;
    trans.rxlength = 24;
    trans.tx_buffer = NULL;
    trans.rx_buffer = NULL;
    
    esp_err_t ret = spi_device_polling_transmit(spi_device_, &trans);
    if (ret != ESP_OK) {
        ESP_LOGE(TAG, "Failed to read angle data: %s", esp_err_to_name(ret));
        return ret;
    }
    
    // Combine 24 bits into 32-bit value (like Scott's code)
    uint32_t spi_32 = (trans.rx_data[0] << 16) | (trans.rx_data[1] << 8) | trans.rx_data[2];
    
    // Extract 14-bit angle value (shift right by 10)
    uint32_t angle_spi = spi_32 >> 10;
    
    // Store the full 14-bit value (0-16383) for proper scaling
    *raw_angle = (uint16_t)(angle_spi & 0x3FFF);
    
    return ESP_OK;
}

// Read angle in degrees
esp_err_t MT6701::readAngleDegrees(float* angle_degrees) {
    uint16_t raw_angle;
    esp_err_t ret = readAngle(&raw_angle);
    if (ret != ESP_OK) {
        return ret;
    }
    
    *angle_degrees = convertRawToDegrees(raw_angle);
    return ESP_OK;
}

// Read angle in radians
esp_err_t MT6701::readAngleRadians(float* angle_radians) {
    uint16_t raw_angle;
    esp_err_t ret = readAngle(&raw_angle);
    if (ret != ESP_OK) {
        return ret;
    }
    
    *angle_radians = convertRawToRadians(raw_angle);
    return ESP_OK;
}

// Read status register
esp_err_t MT6701::readStatus(uint8_t* status) {
    if (!initialized_) {
        ESP_LOGE(TAG, "MT6701 not initialized");
        return ESP_ERR_INVALID_STATE;
    }
    
    esp_err_t ret = readRegister(MT6701_STATUS_REG, status, 1);
    if (ret != ESP_OK) {
        ESP_LOGE(TAG, "Failed to read status register: %s", esp_err_to_name(ret));
        return ret;
    }
    
    last_status_ = *status;
    return ESP_OK;
}

// Check if magnet is OK
bool MT6701::isMagnetOK() {
    return (last_status_ & MT6701_STATUS_MAGNET_OK) != 0;
}

// Check if AGC is OK
bool MT6701::isAGCOK() {
    return (last_status_ & MT6701_STATUS_AGC_OK) != 0;
}

// Set SPI host
esp_err_t MT6701::setSPIHost(spi_host_device_t host) {
    if (initialized_) {
        ESP_LOGE(TAG, "Cannot change SPI host while initialized");
        return ESP_ERR_INVALID_STATE;
    }
    
    spi_host_ = host;
    ESP_LOGI(TAG, "SPI host set to %d", spi_host_);
    return ESP_OK;
}

// Set chip select GPIO
esp_err_t MT6701::setChipSelect(int cs_gpio) {
    if (initialized_) {
        ESP_LOGE(TAG, "Cannot change chip select while initialized");
        return ESP_ERR_INVALID_STATE;
    }
    
    cs_gpio_ = cs_gpio;
    ESP_LOGI(TAG, "Chip select GPIO set to %d", cs_gpio_);
    return ESP_OK;
}

// Convert raw value to degrees
float MT6701::convertRawToDegrees(uint16_t raw_value) {
    // MT6701 provides 14-bit resolution (0-16383)
    // Convert to degrees (0-360)
    return (float)raw_value * 360.0f / 16384.0f;
}

// Convert raw value to radians
float MT6701::convertRawToRadians(uint16_t raw_value) {
    // MT6701 provides 14-bit resolution (0-16383)
    // Convert to radians (0-2π)
    return (float)raw_value * 2.0f * M_PI / 16384.0f;
}

// Convert degrees to raw value
uint16_t MT6701::convertDegreesToRaw(float degrees) {
    // Normalize degrees to 0-360 range
    while (degrees < 0.0f) degrees += 360.0f;
    while (degrees >= 360.0f) degrees -= 360.0f;
    
    // Convert to raw value
    return (uint16_t)(degrees * 16384.0f / 360.0f);
}

// Convert radians to raw value
uint16_t MT6701::convertRadiansToRaw(float radians) {
    // Normalize radians to 0-2π range
    while (radians < 0.0f) radians += 2.0f * M_PI;
    while (radians >= 2.0f * M_PI) radians -= 2.0f * M_PI;
    
    // Convert to raw value
    return (uint16_t)(radians * 16384.0f / (2.0f * M_PI));
}

// Private methods
esp_err_t MT6701::readRegister(uint8_t reg, uint8_t* data, size_t len) {
    if (!spi_device_) {
        ESP_LOGE(TAG, "SPI device not initialized");
        return ESP_ERR_INVALID_STATE;
    }
    
    // Prepare SPI transaction
    spi_transaction_t trans = {};
    trans.cmd = reg;
    trans.length = len * 8;  // Length in bits
    trans.rx_buffer = data;
    trans.rxlength = len * 8;  // Receive length in bits
    
    // Execute SPI transaction
    esp_err_t ret = spi_device_transmit(spi_device_, &trans);
    if (ret != ESP_OK) {
        ESP_LOGE(TAG, "Failed to execute SPI transaction: %s", esp_err_to_name(ret));
        return ret;
    }
    
    return ESP_OK;
}



esp_err_t MT6701::checkConnection() {
    // Try to read the status register to check connection
    uint8_t status;
    esp_err_t ret = readStatus(&status);
    if (ret != ESP_OK) {
        ESP_LOGE(TAG, "Failed to read status during connection check: %s", esp_err_to_name(ret));
        return ret;
    }
    
    ESP_LOGI(TAG, "MT6701 connection verified, status: 0x%02X", status);
    return ESP_OK;
} 