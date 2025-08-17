#pragma once

#include <vector>
#include <cstdint>
#include <algorithm>
#include <cmath>

// RGB color structure
struct RGBColor {
    uint8_t r, g, b;
    
    RGBColor() : r(0), g(0), b(0) {}
    RGBColor(uint8_t red, uint8_t green, uint8_t blue) : r(red), g(green), b(blue) {}
    
    // Color blending
    RGBColor blend(const RGBColor& other, float alpha) const {
        return RGBColor(
            static_cast<uint8_t>(r * (1.0f - alpha) + other.r * alpha),
            static_cast<uint8_t>(g * (1.0f - alpha) + other.g * alpha),
            static_cast<uint8_t>(b * (1.0f - alpha) + other.b * alpha)
        );
    }
};

// Gradient stop structure
struct GradientStop {
    float position;  // 0.0 to 1.0
    RGBColor color;
    
    GradientStop(float pos, const RGBColor& col) : position(pos), color(col) {}
};

// Multi-color gradient
struct MultiGradient {
    std::vector<GradientStop> stops;
    
    MultiGradient() {}
    
    // Add a color stop
    void addStop(float position, const RGBColor& color) {
        stops.emplace_back(position, color);
        // Sort by position
        std::sort(stops.begin(), stops.end(), 
                 [](const GradientStop& a, const GradientStop& b) {
                     return a.position < b.position;
                 });
    }
    
    // Get color at position (0.0 to 1.0)
    RGBColor getColorAt(float position) const;
    
    // Create a rainbow gradient
    static MultiGradient createRainbow();
    
    // Create a fire gradient
    static MultiGradient createFire();
    
    // Create an ocean gradient
    static MultiGradient createOcean();
    
    // Create a smooth multi-color gradient from an array of colors
    static MultiGradient createMultiColor(const std::vector<RGBColor>& colors, bool seamless = true, float blendLevel = 0.1f);
};

// Animation direction enum
enum class AnimationDirection {
    LEFT_TO_RIGHT,
    RIGHT_TO_LEFT,
    TOP_TO_BOTTOM,
    BOTTOM_TO_TOP,
    CLOCKWISE,
    COUNTERCLOCKWISE,
    RADIAL_OUT,
    RADIAL_IN
};

// Animation type enum
enum class AnimationType {
    GRADIENT,
    RAINBOW,
    WAVE,
    PULSE,
    ROTATE,
    RADIAL_SWEEP
};

// Virtual Canvas class for rendering animations
class VirtualCanvas {
public:
    VirtualCanvas(uint16_t width, uint16_t height);
    ~VirtualCanvas();
    
    // Canvas management
    void clear(const RGBColor& color = RGBColor(0, 0, 0));
    void setPixel(uint16_t x, uint16_t y, const RGBColor& color);
    RGBColor getPixel(uint16_t x, uint16_t y) const;
    
    // Animation rendering
    void drawGradient(const RGBColor& start, const RGBColor& end, AnimationDirection direction, float progress);
    void drawMultiGradient(const MultiGradient& gradient, AnimationDirection direction, float progress);
    void drawRainbowGradient(AnimationDirection direction, float progress);
    void drawRadialGradient(const RGBColor& center, const RGBColor& edge, float progress);
    void drawWave(const RGBColor& color, AnimationDirection direction, float progress, float frequency = 1.0f);
    void drawPulse(const RGBColor& color, float progress);
    void drawRotate(const RGBColor& color, float progress, float radius = 0.5f);
    void drawRadialSweep(const RGBColor& color, AnimationDirection direction, float progress);
    
    // LED sampling
    RGBColor sampleLED(uint8_t ledIndex, uint8_t numLeds, uint16_t startAngle = 0) const;
    
    // Canvas properties
    uint16_t getWidth() const { return width; }
    uint16_t getHeight() const { return height; }
    
private:
    uint16_t width, height;
    std::vector<RGBColor> buffer;
    
    // Helper functions
    uint32_t getIndex(uint16_t x, uint16_t y) const;
    bool isValidPosition(uint16_t x, uint16_t y) const;
    float calculateDistance(uint16_t x, uint16_t y, uint16_t centerX, uint16_t centerY) const;
    void calculateLEDPosition(uint8_t ledIndex, uint8_t numLeds, uint16_t startAngle, 
                           uint16_t& x, uint16_t& y) const;
    RGBColor hsvToRgb(float h, float s, float v) const;
}; 