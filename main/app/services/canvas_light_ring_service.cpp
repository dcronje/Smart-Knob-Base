#include "canvas_light_ring_service.h"
#include "esp_log.h"
#include "driver/gpio.h"
#include "led_strip.h"
#include "esp_timer.h"
#include <cstdio>
#include <cmath>

static const char* TAG = "CanvasLightRing";

CanvasLightRingService::CanvasLightRingService(uint8_t numLeds, uint16_t startAngle, gpio_num_t pin)
    : numLeds(numLeds), startAngle(startAngle), pin(pin),
      led_strip(nullptr), updateTaskHandle(nullptr), commandQueue(nullptr), bufferMutex(nullptr) {
    
    // Create canvas with 64x64 resolution (good balance of performance and quality)
    canvas = std::make_unique<VirtualCanvas>(64, 64);
}

CanvasLightRingService::~CanvasLightRingService() {
    stop();
    
    if (led_strip) {
        led_strip_del(led_strip);
    }
    
    if (updateTaskHandle) {
        vTaskDelete(updateTaskHandle);
    }
    if (commandQueue) {
        vQueueDelete(commandQueue);
    }
    if (bufferMutex) {
        vSemaphoreDelete(bufferMutex);
    }
}

bool CanvasLightRingService::initialize() {
    // Create FreeRTOS objects
    commandQueue = xQueueCreate(10, sizeof(AnimationConfig));
    bufferMutex = xSemaphoreCreateMutex();
    
    if (!commandQueue || !bufferMutex) {
        ESP_LOGE(TAG, "Failed to create FreeRTOS objects");
        return false;
    }
    
    // Initialize LED strip
    led_strip_config_t strip_config = {};
    strip_config.strip_gpio_num = pin;
    strip_config.max_leds = numLeds;
    strip_config.led_model = LED_MODEL_WS2812;
    strip_config.color_component_format = LED_STRIP_COLOR_COMPONENT_FMT_GRB;
    
#if CONFIG_BLINK_LED_STRIP_BACKEND_RMT
    led_strip_rmt_config_t rmt_config = {};
    rmt_config.resolution_hz = 10 * 1000 * 1000; // 10MHz
    rmt_config.flags.with_dma = false;
    esp_err_t ret = led_strip_new_rmt_device(&strip_config, &rmt_config, &led_strip);
#elif CONFIG_BLINK_LED_STRIP_BACKEND_SPI
    led_strip_spi_config_t spi_config = {};
    spi_config.spi_bus = SPI2_HOST;
    spi_config.flags.with_dma = true;
    esp_err_t ret = led_strip_new_spi_device(&strip_config, &spi_config, &led_strip);
#else
    ESP_LOGE(TAG, "No supported LED strip backend configured");
    return false;
#endif

    if (ret != ESP_OK) {
        ESP_LOGE(TAG, "Failed to initialize LED strip: %s", esp_err_to_name(ret));
        return false;
    }
    
    // Clear all LEDs initially
    led_strip_clear(led_strip);
    
    ESP_LOGI(TAG, "Canvas Light Ring Service initialized successfully with %d LEDs", numLeds);
    return true;
}

void CanvasLightRingService::start() {
    // Create update task
    BaseType_t result = xTaskCreate(
        updateTaskWrapper,
        "CanvasLightRing",
        4096,
        this,
        3,
        &updateTaskHandle
    );
    
    if (result != pdPASS) {
        ESP_LOGE(TAG, "Failed to create Canvas Light Ring update task");
    } else {
        ESP_LOGI(TAG, "Canvas Light Ring Service started");
    }
}

void CanvasLightRingService::stop() {
    if (updateTaskHandle) {
        vTaskDelete(updateTaskHandle);
        updateTaskHandle = nullptr;
    }
}

void CanvasLightRingService::setAnimation(const AnimationConfig& config) {
    if (commandQueue) {
        xQueueSend(commandQueue, &config, pdMS_TO_TICKS(100));
    }
}

void CanvasLightRingService::setMultiGradient(const MultiGradient& gradient, AnimationDirection direction, float speed) {
    // Create an animation config for the multi-color gradient
    AnimationConfig config;
    config.type = AnimationType::GRADIENT;
    config.direction = direction;
    config.speed = speed;
    config.gradient = gradient;
    config.loop = true;
    
    // Send the configuration through the queue only (safer)
    if (commandQueue) {
        xQueueSend(commandQueue, &config, pdMS_TO_TICKS(100));
        ESP_LOGI(TAG, "Multi-color gradient queued with %zu color stops, speed: %.2f, direction: %d", 
                  gradient.stops.size(), speed, static_cast<int>(direction));
    } else {
        ESP_LOGE(TAG, "Command queue not available for multi-color gradient");
    }
}

void CanvasLightRingService::updateAnimation(float deltaTime) {
    if (!canvas) return;
    
    // Update animation progress
    animationProgress += currentAnimation.speed * deltaTime;
    
    // Handle looping
    if (currentAnimation.loop) {
        animationProgress = fmod(animationProgress, 1.0f);
        if (animationProgress < 0.0f) animationProgress += 1.0f;
    } else {
        if (animationProgress >= 1.0f) {
            animationProgress = 1.0f;
        }
    }
    
    // Debug logging for animation progress
    static uint32_t lastLogTime = 0;
    if (esp_timer_get_time() / 1000000 - lastLogTime > 1) { // Log every second
        // ESP_LOGI(TAG, "Animation progress: %.3f, speed: %.2f, type: %d, stops: %zu", 
        //           animationProgress, currentAnimation.speed, static_cast<int>(currentAnimation.type), 
        //           currentAnimation.gradient.stops.size());
        lastLogTime = esp_timer_get_time() / 1000000;
    }
    
    // Render animation to canvas
    renderAnimation();
}

void CanvasLightRingService::setBrightness(float newBrightness) {
    brightness = std::max(0.0f, std::min(1.0f, newBrightness));
}

void CanvasLightRingService::updateLEDs() {
    if (!canvas || !bufferMutex || !led_strip) return;
    
    if (xSemaphoreTake(bufferMutex, pdMS_TO_TICKS(10)) == pdTRUE) {
        // Sample each LED from the canvas and send to LED strip
        ESP_LOGD(TAG, "Updating %d LEDs", numLeds);
        for (uint8_t i = 0; i < numLeds; i++) {
            RGBColor ledColor = canvas->sampleLED(i, numLeds, startAngle);
            
            // Apply brightness
            uint8_t r = static_cast<uint8_t>(ledColor.r * brightness);
            uint8_t g = static_cast<uint8_t>(ledColor.g * brightness);
            uint8_t b = static_cast<uint8_t>(ledColor.b * brightness);
            
            // Set pixel in LED strip (WS2812B expects GRB order)
            led_strip_set_pixel(led_strip, i, r, g, b);
            
            // Debug logging for first few LEDs and last few LEDs
            if (i < 4 || i >= numLeds - 4) {
                ESP_LOGD(TAG, "LED %d: R=%d, G=%d, B=%d", i, r, g, b);
            }
        }
        
        // Refresh the strip to send data to all LEDs
        esp_err_t ret = led_strip_refresh(led_strip);
        if (ret != ESP_OK) {
            ESP_LOGE(TAG, "Failed to refresh LED strip: %s", esp_err_to_name(ret));
        }
        
        xSemaphoreGive(bufferMutex);
    }
}

void CanvasLightRingService::setBackgroundColor(const RGBColor& color) {
    backgroundColor = color;
    if (canvas) {
        canvas->clear(backgroundColor);
    }
}

void CanvasLightRingService::updateTask(void* params) {
    TickType_t lastWakeTime = xTaskGetTickCount();
    const TickType_t frequency = pdMS_TO_TICKS(16); // ~60 FPS
    
    while (true) {
        // Check for new animation commands
        AnimationConfig newConfig;
        if (xQueueReceive(commandQueue, &newConfig, 0) == pdTRUE) {
            currentAnimation = newConfig;
            animationProgress = 0.0f;
        }
        
        // Update animation
        updateAnimation(0.016f); // 16ms = ~60 FPS
        
        // Update LEDs
        updateLEDs();
        
        // Wait for next frame
        vTaskDelayUntil(&lastWakeTime, frequency);
    }
}



void CanvasLightRingService::renderAnimation() {
    if (!canvas) return;
    
    // Clear canvas with background color
    canvas->clear(backgroundColor);
    
    // Render based on animation type
    switch (currentAnimation.type) {
        case AnimationType::GRADIENT:
            // Check if we have a multi-color gradient or simple start/end colors
            if (currentAnimation.gradient.stops.size() > 0) {
                // Use the multi-color gradient
                ESP_LOGD(TAG, "Rendering multi-color gradient with %zu stops, progress: %.3f", 
                         currentAnimation.gradient.stops.size(), animationProgress);
                canvas->drawMultiGradient(currentAnimation.gradient, currentAnimation.direction, animationProgress);
            } else {
                // Use simple start/end color gradient
                ESP_LOGD(TAG, "Rendering simple gradient, progress: %.3f", animationProgress);
                canvas->drawGradient(currentAnimation.startColor, currentAnimation.endColor, 
                                   currentAnimation.direction, animationProgress);
            }
            break;
            
        case AnimationType::RAINBOW:
            canvas->drawRainbowGradient(currentAnimation.direction, animationProgress);
            break;
            
        case AnimationType::WAVE:
            canvas->drawWave(currentAnimation.startColor, currentAnimation.direction, 
                           animationProgress, currentAnimation.frequency);
            break;
            
        case AnimationType::PULSE:
            canvas->drawPulse(currentAnimation.startColor, animationProgress);
            break;
            
        case AnimationType::ROTATE:
            canvas->drawRotate(currentAnimation.startColor, animationProgress, currentAnimation.radius);
            break;
            
        case AnimationType::RADIAL_SWEEP:
            canvas->drawRadialSweep(currentAnimation.startColor, currentAnimation.direction, animationProgress);
            break;
    }
}

void CanvasLightRingService::updateTaskWrapper(void* params) {
    CanvasLightRingService* service = static_cast<CanvasLightRingService*>(params);
    service->updateTask(params);
}

bool CanvasLightRingService::setLightingConfig(LightingConfig config) {
    ESP_LOGI(TAG, "setLightingConfig called with mode=%d, RGB=(%d,%d,%d), brightness=%d%%, speed=%d%%", 
             config.mode, config.red, config.green, config.blue, 
             config.brightness, config.animationSpeed);
    
    // ===== VALIDATION PHASE =====
    // Validate all inputs before setting any values
    
    // Validate mode (must be 0-10)
    if (config.mode < 0 || config.mode > 10) {
        ESP_LOGE(TAG, "Invalid mode: %d (must be 0-10)", config.mode);
        return false;
    }
    
    // Validate RGB components (must be 0-255)
    if (config.red < 0 || config.red > 255) {
        ESP_LOGE(TAG, "Invalid red component: %d (must be 0-255)", config.red);
        return false;
    }
    if (config.green < 0 || config.green > 255) {
        ESP_LOGE(TAG, "Invalid green component: %d (must be 0-255)", config.green);
        return false;
    }
    if (config.blue < 0 || config.blue > 255) {
        ESP_LOGE(TAG, "Invalid blue component: %d (must be 0-255)", config.blue);
        return false;
    }
    
    // Validate brightness (must be 0-100)
    if (config.brightness < 0 || config.brightness > 100) {
        ESP_LOGE(TAG, "Invalid brightness: %d%% (must be 0-100)", config.brightness);
        return false;
    }
    
    // Validate animation speed (must be 0-100)
    if (config.animationSpeed < 0 || config.animationSpeed > 100) {
        ESP_LOGE(TAG, "Invalid animation speed: %d%% (must be 0-100)", config.animationSpeed);
        return false;
    }
    
    // ===== APPLICATION PHASE =====
    // All validation passed, now apply the values
    
    ESP_LOGI(TAG, "Applying lighting configuration:");
    ESP_LOGI(TAG, "  Mode: %d", config.mode);
    ESP_LOGI(TAG, "  RGB Color: (%d, %d, %d)", config.red, config.green, config.blue);
    ESP_LOGI(TAG, "  Brightness: %d%%", config.brightness);
    ESP_LOGI(TAG, "  Animation Speed: %d%%", config.animationSpeed);
    
    // Apply lighting configuration
    configMode_ = config.mode;
    configRed_ = config.red;
    configGreen_ = config.green;
    configBlue_ = config.blue;
    configBrightness_ = config.brightness;
    configAnimationSpeed_ = config.animationSpeed;
    
    // Apply to the light ring service
    // Convert brightness percentage to 0.0-1.0 range
    float brightnessFloat = config.brightness / 100.0f;
    setBrightness(brightnessFloat);
    
    // Set background color based on RGB values
    RGBColor newColor(config.red, config.green, config.blue);
    setBackgroundColor(newColor);
    
    // Create animation config based on mode
    AnimationConfig animConfig;
    animConfig.type = static_cast<AnimationType>(config.mode);
    animConfig.startColor = newColor;
    animConfig.endColor = newColor;
    animConfig.speed = config.animationSpeed / 100.0f; // Convert to 0.0-1.0 range
    animConfig.loop = true;
    
    // Set the animation
    setAnimation(animConfig);
    
    ESP_LOGI(TAG, "Lighting configuration applied successfully - returning true");
    return true;
}

LightingConfig CanvasLightRingService::getCurrentLightingConfig() const {
    LightingConfig currentLightingConfig = {
        .mode = configMode_,
        .red = configRed_,
        .green = configGreen_,
        .blue = configBlue_,
        .brightness = configBrightness_,
        .animationSpeed = configAnimationSpeed_
    };
    return currentLightingConfig;
} 