#include <stdio.h>
#include <math.h>
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "esp_log.h"
#include "driver/spi_master.h"
#include "driver/gpio.h"

// Include your custom MT6701 library
#include "app/libraries/mt6701/mt6701.h"
#include "app/constants.h"

static const char *TAG = "MT6701_Test";

// SPI bus setup
static esp_err_t setup_spi_bus() {
    ESP_LOGI(TAG, "Setting up SPI bus...");
    
    // Configure SPI bus
    spi_bus_config_t bus_config = {};
    bus_config.mosi_io_num = -1;  // MT6701 doesn't use MOSI
    bus_config.miso_io_num = MT6701_DATA_GPIO;
    bus_config.sclk_io_num = MT6701_CLK_GPIO;
    bus_config.quadwp_io_num = -1;
    bus_config.quadhd_io_num = -1;
    bus_config.max_transfer_sz = 1000;
    
    esp_err_t ret = spi_bus_initialize(SPI3_HOST, &bus_config, SPI_DMA_CH_AUTO);
    if (ret != ESP_OK) {
        ESP_LOGE(TAG, "Failed to initialize SPI bus: %s", esp_err_to_name(ret));
        return ret;
    }
    
    ESP_LOGI(TAG, "SPI bus initialized successfully");
    return ESP_OK;
}

// Test the MT6701 sensor
static void test_mt6701_sensor() {
    ESP_LOGI(TAG, "🎯 Starting MT6701 sensor test...");
    
    // Create MT6701 instance using your library
    MT6701 sensor(SPI3_HOST, MT6701_CS_GPIO, MT6701_CLK_GPIO, MT6701_DATA_GPIO);
    
    // Initialize the sensor
    esp_err_t ret = sensor.initialize();
    if (ret != ESP_OK) {
        ESP_LOGE(TAG, "❌ Failed to initialize MT6701 sensor");
        return;
    }
    
    ESP_LOGI(TAG, "✅ MT6701 sensor initialized successfully");
    
    // Test 1: Read multiple angles to check for stability
    ESP_LOGI(TAG, "📊 Test 1: Reading angles to check stability...");
    
    uint16_t raw_angles[10];
    float degree_angles[10];
    
    for (int i = 0; i < 10; i++) {
        ret = sensor.readAngle(&raw_angles[i]);
        if (ret != ESP_OK) {
            ESP_LOGE(TAG, "Failed to read angle %d: %s", i, esp_err_to_name(ret));
            continue;
        }
        
        ret = sensor.readAngleDegrees(&degree_angles[i]);
        if (ret != ESP_OK) {
            ESP_LOGE(TAG, "Failed to read angle degrees %d: %s", i, esp_err_to_name(ret));
            continue;
        }
        
        ESP_LOGI(TAG, "Reading %d: raw=0x%04X (%d), degrees=%.2f°", 
                 i, raw_angles[i], raw_angles[i], degree_angles[i]);
        
        vTaskDelay(pdMS_TO_TICKS(100));
    }
    
    // Test 2: Check for sensor variation
    ESP_LOGI(TAG, "🔍 Test 2: Analyzing sensor readings...");
    
    bool all_same = true;
    uint16_t first_reading = raw_angles[0];
    for (int i = 1; i < 10; i++) {
        if (raw_angles[i] != first_reading) {
            all_same = false;
            break;
        }
    }
    
    if (all_same) {
        ESP_LOGW(TAG, "⚠️  WARNING: All readings are identical (0x%04X) - possible hardware issue!", first_reading);
    } else {
        ESP_LOGI(TAG, "✅ Readings show variation - sensor appears to be working");
    }
    
    // Test 3: Check sensor status
    ESP_LOGI(TAG, "📋 Test 3: Checking sensor status...");
    
    uint8_t status;
    ret = sensor.readStatus(&status);
    if (ret == ESP_OK) {
        ESP_LOGI(TAG, "Status: 0x%02X", status);
        ESP_LOGI(TAG, "Magnet OK: %s", sensor.isMagnetOK() ? "YES" : "NO");
        ESP_LOGI(TAG, "AGC OK: %s", sensor.isAGCOK() ? "YES" : "NO");
    } else {
        ESP_LOGW(TAG, "Could not read status: %s", esp_err_to_name(ret));
    }
    
    // Test 4: Continuous monitoring
    ESP_LOGI(TAG, "🔄 Test 4: Continuous monitoring (rotate knob manually)...");
    
    float last_angle = 0.0f;
    uint32_t change_count = 0;
    uint32_t total_reads = 0;
    
    for (int i = 0; i < 100; i++) {  // Monitor for 10 seconds
        float current_angle;
        ret = sensor.readAngleDegrees(&current_angle);
        
        if (ret == ESP_OK) {
            total_reads++;
            
            // Check for significant change (>1 degree)
            float diff = fabs(current_angle - last_angle);
            if (diff > 180.0f) diff = 360.0f - diff;  // Handle wrap-around
            
            if (diff > 1.0f) {
                change_count++;
                ESP_LOGI(TAG, "🔄 Angle changed: %.2f° -> %.2f° (diff=%.2f°)", 
                         last_angle, current_angle, diff);
                last_angle = current_angle;
            }
        } else {
            ESP_LOGE(TAG, "Read error: %s", esp_err_to_name(ret));
        }
        
        vTaskDelay(pdMS_TO_TICKS(100));
    }
    
    ESP_LOGI(TAG, "📊 Results: %lu angle changes out of %lu reads (%.1f%%)", 
             change_count, total_reads, (float)change_count / total_reads * 100.0f);
    
    if (change_count == 0) {
        ESP_LOGW(TAG, "❌ No angle changes detected - likely hardware issue");
    } else {
        ESP_LOGI(TAG, "✅ Sensor appears to be working correctly");
    }
    
    ESP_LOGI(TAG, "🏁 MT6701 test completed");
}

extern "C" void app_main() {
    ESP_LOGI(TAG, "🚀 Starting MT6701 Hardware Test");
    
    // Setup SPI bus
    esp_err_t ret = setup_spi_bus();
    if (ret != ESP_OK) {
        ESP_LOGE(TAG, "Failed to setup SPI bus, aborting test");
        return;
    }
    
    // Test the sensor
    test_mt6701_sensor();
    
    // Keep the program running
    while (true) {
        vTaskDelay(pdMS_TO_TICKS(1000));
    }
}
