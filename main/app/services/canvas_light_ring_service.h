#pragma once

#include "virtual_canvas.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "freertos/queue.h"
#include "freertos/semphr.h"
#include "driver/gpio.h"
#include "led_strip.h"
#include <memory>

// Animation configuration
struct AnimationConfig {
    AnimationType type = AnimationType::GRADIENT;
    AnimationDirection direction = AnimationDirection::LEFT_TO_RIGHT;
    RGBColor startColor = RGBColor(255, 0, 0);
    RGBColor endColor = RGBColor(0, 0, 255);
    MultiGradient gradient;  // For multi-color gradients
    float speed = 1.0f;
    float frequency = 1.0f;
    float radius = 0.5f;
    bool loop = true;
    uint32_t duration = 0; // 0 = infinite
};

// Lighting configuration for UART communication
struct LightingConfig {
    int mode;                                        // Animation mode (0-10)
    int red;                                         // Red component (0-255)
    int green;                                       // Green component (0-255)
    int blue;                                        // Blue component (0-255)
    int brightness;                                  // Brightness (0-100)
    int animationSpeed;                              // Animation speed (0-100)
};

// Canvas-based Light Ring Service
class CanvasLightRingService {
public:
    CanvasLightRingService(uint8_t numLeds, uint16_t startAngle, gpio_num_t pin);
    ~CanvasLightRingService();
    
    // Initialization
    bool initialize();
    void start();
    void stop();
    
    // Animation control
    void setAnimation(const AnimationConfig& config);
    void setMultiGradient(const MultiGradient& gradient, AnimationDirection direction, float speed);
    void updateAnimation(float deltaTime);
    void setBrightness(float brightness);
    
    // LED control
    void updateLEDs();
    void setBackgroundColor(const RGBColor& color);
    
    // Service properties
    uint8_t getNumLeds() const { return numLeds; }
    float getBrightness() const { return brightness; }
    
    // Configuration management
    bool setLightingConfig(LightingConfig config);
    LightingConfig getCurrentLightingConfig() const;
    
private:
    // Configuration
    uint8_t numLeds;
    uint16_t startAngle;
    gpio_num_t pin;
    
    // Canvas
    std::unique_ptr<VirtualCanvas> canvas;
    AnimationConfig currentAnimation;
    float animationProgress = 0.0f;
    float brightness = 1.0f;
    RGBColor backgroundColor = RGBColor(0, 0, 0);
    
    // LED strip
    led_strip_handle_t led_strip;
    
    // FreeRTOS
    TaskHandle_t updateTaskHandle;
    QueueHandle_t commandQueue;
    SemaphoreHandle_t bufferMutex;
    
    // Internal methods
    void updateTask(void* params);
    void renderAnimation();
    static void updateTaskWrapper(void* params);
    
    // Lighting Configuration
    int configMode_{1};                                         // Configured animation mode
    int configRed_{255};                                        // Configured red component
    int configGreen_{0};                                        // Configured green component
    int configBlue_{0};                                         // Configured blue component
    int configBrightness_{100};                                 // Configured brightness
    int configAnimationSpeed_{50};                              // Configured animation speed
}; 