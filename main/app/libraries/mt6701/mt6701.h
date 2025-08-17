#pragma once

#include <cstdint>
#include "driver/spi_master.h"
#include "driver/gpio.h"
#include "esp_log.h"

// MT6701 SPI Configuration
#define MT6701_SPI_HOST SPI3_HOST
#define MT6701_SPI_MODE 1
#define MT6701_SPI_CLOCK_SPEED 4000000  // 4MHz
#define MT6701_SPI_QUEUE_SIZE 1

// MT6701 SPI Commands
#define MT6701_READ_ANGLE_CMD 0x03
#define MT6701_READ_STATUS_CMD 0x0A
#define MT6701_ANGLE_REG 0x03
#define MT6701_STATUS_REG 0x0A

// MT6701 Status bits
#define MT6701_STATUS_MAGNET_OK 0x01
#define MT6701_STATUS_AGC_OK 0x02

// MT6701 Magnetic Encoder class for ESP32-S3
class MT6701 {
public:
    // Constructor
    MT6701(spi_host_device_t spi_host, int cs_gpio, int clk_gpio, int data_gpio);
    ~MT6701();

    // Initialize the sensor
    esp_err_t initialize();

    // Read angle data
    esp_err_t readAngle(uint16_t* raw_angle);
    esp_err_t readAngleDegrees(float* angle_degrees);
    esp_err_t readAngleRadians(float* angle_radians);
    
    // Read status
    esp_err_t readStatus(uint8_t* status);
    bool isMagnetOK();
    bool isAGCOK();
    
    // Configuration
    esp_err_t setSPIHost(spi_host_device_t host);
    esp_err_t setChipSelect(int cs_gpio);
    
    // Utility functions
    float convertRawToDegrees(uint16_t raw_value);
    float convertRawToRadians(uint16_t raw_value);
    uint16_t convertDegreesToRaw(float degrees);
    uint16_t convertRadiansToRaw(float radians);

private:
    // SPI configuration
    spi_host_device_t spi_host_;
    int cs_gpio_;
    int clk_gpio_;
    int data_gpio_;
    spi_device_handle_t spi_device_;
    
    // State
    bool initialized_;
    uint8_t last_status_;
    
    // Private methods
    esp_err_t readRegister(uint8_t reg, uint8_t* data, size_t len);
    esp_err_t checkConnection();
}; 