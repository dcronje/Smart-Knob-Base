#pragma once

#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "esp_err.h"

// Light ring demo task
void lightRingDemoTask(void* params);

// GPIO initialization for LED data pin
esp_err_t initLightRingGPIO();

// LED control functions
void updateLightRing();
void setLedColor(uint8_t led_index, uint8_t r, uint8_t g, uint8_t b);
void setAllLeds(uint8_t r, uint8_t g, uint8_t b);
void turnOffAllLeds();


// Color conversion
typedef struct {
    uint8_t r, g, b;
} rgb_color_t;
rgb_color_t hsvToRgb(uint8_t h, uint8_t s, uint8_t v); 