#include "light_ring_demo.h"
#include "constants.h"
#include "canvas_light_ring_service.h"
#include "esp_log.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include <math.h>

static const char *TAG = "LightRingDemo";

// WS2812B LED configuration
#define NUM_LEDS 24

// Canvas Light Ring Service instance
static std::unique_ptr<CanvasLightRingService> lightRingService;
static bool lightRingInitialized = false;

// Light ring demo task
void lightRingDemoTask(void* params) {
    ESP_LOGI(TAG, "Light ring demo task started on core %d", xPortGetCoreID());
    
    // Initialize the Canvas Light Ring Service
    lightRingService = std::make_unique<CanvasLightRingService>(NUM_LEDS, 0, (gpio_num_t)LED_GPIO_PIN);
    
    if (!lightRingService->initialize()) {
        ESP_LOGE(TAG, "Failed to initialize Canvas Light Ring Service");
        return;
    }
    
    lightRingService->start();
    lightRingInitialized = true;
    
    ESP_LOGI(TAG, "Canvas Light Ring Service started successfully");
    
    // Demo pattern variables
    uint8_t pattern = 0;
    uint8_t hue = 0;

    // Testing working rainbow pattern first
    ESP_LOGI(TAG, "Testing working rainbow pattern");
    
    // Use the working rainbow gradient
    AnimationConfig config;
    config.type = AnimationType::RAINBOW;
    config.direction = AnimationDirection::COUNTERCLOCKWISE;
    config.speed = 0.5f;
    
    // Set the animation
    lightRingService->setAnimation(config);
    
    // Set brightness
    lightRingService->setBrightness(0.8f);
    
    ESP_LOGI(TAG, "Rainbow pattern set - should work smoothly");
    
    while (true) {
        vTaskDelay(pdMS_TO_TICKS(1000));
    }
    
    // Main demo loop
    while (true) {
        // Create different animation configurations
        AnimationConfig config;
        
        switch (pattern) {
            case 0:
                // Rainbow gradient
                ESP_LOGI(TAG, "Pattern 0: Rainbow gradient");
                config.type = AnimationType::RAINBOW;
                config.direction = AnimationDirection::CLOCKWISE;
                config.speed = 0.5f;
                break;
                
            case 1:
                // Breathing pulse
                ESP_LOGI(TAG, "Pattern 1: Breathing pulse");
                config.type = AnimationType::PULSE;
                config.startColor = RGBColor(255, 0, 0); // Red
                config.speed = 1.0f;
                break;
                
            case 2:
                // Wave animation
                ESP_LOGI(TAG, "Pattern 2: Wave animation");
                config.type = AnimationType::WAVE;
                config.startColor = RGBColor(0, 255, 0); // Green
                config.direction = AnimationDirection::LEFT_TO_RIGHT;
                config.speed = 0.8f;
                config.frequency = 2.0f;
                break;
                
            case 3:
                // Radial sweep
                ESP_LOGI(TAG, "Pattern 3: Radial sweep");
                config.type = AnimationType::RADIAL_SWEEP;
                config.startColor = RGBColor(0, 0, 255); // Blue
                config.direction = AnimationDirection::CLOCKWISE;
                config.speed = 0.6f;
                break;
                
            case 4:
                // Multi-color gradient
                ESP_LOGI(TAG, "Pattern 4: Multi-color gradient");
                config.type = AnimationType::GRADIENT;
                config.startColor = RGBColor(255, 0, 0); // Red
                config.endColor = RGBColor(0, 255, 255); // Cyan
                config.direction = AnimationDirection::CLOCKWISE;
                config.speed = 0.4f;
                break;
        }
        
        // Set the animation
        lightRingService->setAnimation(config);
        
        // Set brightness based on pattern
        float brightness = 0.7f + 0.3f * sin(hue * 0.1f);
        lightRingService->setBrightness(brightness);
        
        // Wait for pattern to complete
        vTaskDelay(pdMS_TO_TICKS(3000)); // 3 seconds per pattern
        
        // Move to next pattern
        pattern = (pattern + 1) % 5;
        hue++;
        
        ESP_LOGI(TAG, "Switching to pattern %d", pattern);
    }
}

// GPIO initialization for LED data pin (kept for compatibility)
esp_err_t initLightRingGPIO() {
    ESP_LOGI(TAG, "Initializing light ring GPIO on pin %d", LED_GPIO_PIN);
    
    // Validate GPIO number
    if (LED_GPIO_PIN < 0 || LED_GPIO_PIN > 48) {
        ESP_LOGE(TAG, "Invalid GPIO number: %d", LED_GPIO_PIN);
        return ESP_ERR_INVALID_ARG;
    }
    
    ESP_LOGI(TAG, "GPIO initialization successful for light ring");
    return ESP_OK;
}

// Update the light ring with current colors (now handled by CanvasLightRingService)
void updateLightRing() {
    if (!lightRingInitialized || !lightRingService) {
        return;
    }
    
    // The CanvasLightRingService handles LED updates automatically
    // This function is kept for compatibility but doesn't need to do anything
}

// Convert HSV to RGB color (kept for compatibility)
rgb_color_t hsvToRgb(uint8_t h, uint8_t s, uint8_t v) {
    rgb_color_t rgb = {0, 0, 0};
    
    if (s == 0) {
        // Achromatic (gray)
        rgb.r = rgb.g = rgb.b = v;
        return rgb;
    }
    
    uint8_t sector = h / 43;
    uint16_t f = ((h % 43) * 255) / 43;
    uint8_t p = (v * (255 - s)) / 255;
    uint8_t q = (v * (255 - ((s * f) / 255))) / 255;
    uint8_t t = (v * (255 - ((s * (255 - f)) / 255))) / 255;
    
    switch (sector) {
        case 0:
            rgb.r = v; rgb.g = t; rgb.b = p;
            break;
        case 1:
            rgb.r = q; rgb.g = v; rgb.b = p;
            break;
        case 2:
            rgb.r = p; rgb.g = v; rgb.b = t;
            break;
        case 3:
            rgb.r = p; rgb.g = q; rgb.b = v;
            break;
        case 4:
            rgb.r = t; rgb.g = p; rgb.b = v;
            break;
        default:
            rgb.r = v; rgb.g = p; rgb.b = q;
            break;
    }
    
    return rgb;
}

// Set individual LED color (kept for compatibility)
void setLedColor(uint8_t led_index, uint8_t r, uint8_t g, uint8_t b) {
    if (led_index < NUM_LEDS) {
        // This is now handled by the CanvasLightRingService
        // Kept for compatibility but doesn't affect the actual LEDs
    }
}

// Set all LEDs to same color (kept for compatibility)
void setAllLeds(uint8_t r, uint8_t g, uint8_t b) {
    // This is now handled by the CanvasLightRingService
    // Kept for compatibility but doesn't affect the actual LEDs
}

// Turn off all LEDs (kept for compatibility)
void turnOffAllLeds() {
    // This is now handled by the CanvasLightRingService
    // Kept for compatibility but doesn't affect the actual LEDs
} 