#include "virtual_canvas.h"
#include <cmath>
#include <algorithm>
#include <cstdio>
#include "esp_log.h"
#include <cstring>



VirtualCanvas::VirtualCanvas(uint16_t width, uint16_t height) 
    : width(width), height(height) {
    buffer.resize(width * height);
    clear();
}

VirtualCanvas::~VirtualCanvas() {
}

void VirtualCanvas::clear(const RGBColor& color) {
    std::fill(buffer.begin(), buffer.end(), color);
}

void VirtualCanvas::setPixel(uint16_t x, uint16_t y, const RGBColor& color) {
    if (isValidPosition(x, y)) {
        buffer[getIndex(x, y)] = color;
    }
}

RGBColor VirtualCanvas::getPixel(uint16_t x, uint16_t y) const {
    if (isValidPosition(x, y)) {
        return buffer[getIndex(x, y)];
    }
    return RGBColor(0, 0, 0);
}

void VirtualCanvas::drawGradient(const RGBColor& start, const RGBColor& end, 
                                AnimationDirection direction, float progress) {
    uint16_t centerX = width / 2;
    uint16_t centerY = height / 2;
    
    for (uint16_t y = 0; y < height; y++) {
        for (uint16_t x = 0; x < width; x++) {
            float t = 0.0f;
            
            switch (direction) {
                case AnimationDirection::LEFT_TO_RIGHT:
                    t = static_cast<float>(x) / width;
                    break;
                case AnimationDirection::RIGHT_TO_LEFT:
                    t = static_cast<float>(width - 1 - x) / width;
                    break;
                case AnimationDirection::TOP_TO_BOTTOM:
                    t = static_cast<float>(y) / height;
                    break;
                case AnimationDirection::BOTTOM_TO_TOP:
                    t = static_cast<float>(height - 1 - y) / height;
                    break;
                case AnimationDirection::CLOCKWISE:
                case AnimationDirection::COUNTERCLOCKWISE: {
                    // Calculate angle from center
                    float dx = static_cast<float>(x - centerX);
                    float dy = static_cast<float>(y - centerY);
                    float angle = atan2f(dy, dx);
                    
                    // Convert angle to 0-1 range
                    t = (angle + M_PI) / (2.0f * M_PI);
                    
                    // Reverse for clockwise (since atan2f gives counterclockwise by default)
                    if (direction == AnimationDirection::CLOCKWISE) {
                        t = 1.0f - t;
                    }
                    break;
                }
                default:
                    t = 0.0f;
                    break;
            }
            
            // Apply progress offset and create seamless loop
            t = fmod(t + progress, 1.0f);
            if (t < 0.0f) t += 1.0f;
            
            setPixel(x, y, start.blend(end, t));
        }
    }
}

void VirtualCanvas::drawMultiGradient(const MultiGradient& gradient, AnimationDirection direction, float progress) {
    uint16_t centerX = width / 2;
    uint16_t centerY = height / 2;
    
    for (uint16_t y = 0; y < height; y++) {
        for (uint16_t x = 0; x < width; x++) {
            float t = 0.0f;
            
            switch (direction) {
                case AnimationDirection::LEFT_TO_RIGHT:
                    t = static_cast<float>(x) / width;
                    break;
                case AnimationDirection::RIGHT_TO_LEFT:
                    t = static_cast<float>(width - 1 - x) / width;
                    break;
                case AnimationDirection::TOP_TO_BOTTOM:
                    t = static_cast<float>(y) / height;
                    break;
                case AnimationDirection::BOTTOM_TO_TOP:
                    t = static_cast<float>(height - 1 - y) / height;
                    break;
                case AnimationDirection::CLOCKWISE:
                case AnimationDirection::COUNTERCLOCKWISE: {
                    // Calculate angle from center
                    float dx = static_cast<float>(x - centerX);
                    float dy = static_cast<float>(y - centerY);
                    float angle = atan2f(dy, dx);
                    
                    // Convert angle to 0-1 range
                    t = (angle + M_PI) / (2.0f * M_PI);
                    
                    // Reverse for clockwise (since atan2f gives counterclockwise by default)
                    if (direction == AnimationDirection::CLOCKWISE) {
                        t = 1.0f - t;
                    }
                    break;
                }
                default:
                    t = 0.0f;
                    break;
            }
            
            // Apply progress offset for animation
            t = fmod(t + progress, 1.0f);
            if (t < 0.0f) t += 1.0f;
            
            // Get color from gradient
            RGBColor color = gradient.getColorAt(t);
            setPixel(x, y, color);
        }
    }
}

void VirtualCanvas::drawRainbowGradient(AnimationDirection direction, float progress) {
    // Use the rainbow gradient
    MultiGradient rainbow = MultiGradient::createRainbow();
    drawMultiGradient(rainbow, direction, progress);
}

void VirtualCanvas::drawRadialGradient(const RGBColor& center, const RGBColor& edge, float progress) {
    uint16_t centerX = width / 2;
    uint16_t centerY = height / 2;
    float maxDistance = calculateDistance(0, 0, centerX, centerY);
    
    for (uint16_t y = 0; y < height; y++) {
        for (uint16_t x = 0; x < width; x++) {
            float distance = calculateDistance(x, y, centerX, centerY);
            float t = distance / maxDistance;
            
            // Apply progress offset
            t = fmod(t + progress, 1.0f);
            if (t < 0.0f) t += 1.0f;
            
            setPixel(x, y, center.blend(edge, t));
        }
    }
}

void VirtualCanvas::drawWave(const RGBColor& color, AnimationDirection direction, 
                           float progress, float frequency) {
    for (uint16_t y = 0; y < height; y++) {
        for (uint16_t x = 0; x < width; x++) {
            float waveValue = 0.0f;
            
            switch (direction) {
                case AnimationDirection::LEFT_TO_RIGHT:
                    waveValue = sinf((static_cast<float>(x) / width + progress) * 2.0f * M_PI * frequency);
                    break;
                case AnimationDirection::RIGHT_TO_LEFT:
                    waveValue = sinf((static_cast<float>(width - 1 - x) / width + progress) * 2.0f * M_PI * frequency);
                    break;
                case AnimationDirection::TOP_TO_BOTTOM:
                    waveValue = sinf((static_cast<float>(y) / height + progress) * 2.0f * M_PI * frequency);
                    break;
                case AnimationDirection::BOTTOM_TO_TOP:
                    waveValue = sinf((static_cast<float>(height - 1 - y) / height + progress) * 2.0f * M_PI * frequency);
                    break;
                default:
                    waveValue = 0.0f;
                    break;
            }
            
            // Convert wave value to alpha (0.0 to 1.0)
            float alpha = (waveValue + 1.0f) / 2.0f;
            setPixel(x, y, RGBColor(0, 0, 0).blend(color, alpha));
        }
    }
}

void VirtualCanvas::drawPulse(const RGBColor& color, float progress) {
    // Create a pulsing effect that affects the entire canvas
    float pulseValue = (sinf(progress * 2.0f * M_PI) + 1.0f) / 2.0f;
    
    for (uint16_t y = 0; y < height; y++) {
        for (uint16_t x = 0; x < width; x++) {
            setPixel(x, y, RGBColor(0, 0, 0).blend(color, pulseValue));
        }
    }
}

void VirtualCanvas::drawRotate(const RGBColor& color, float progress, float radius) {
    uint16_t centerX = width / 2;
    uint16_t centerY = height / 2;
    uint16_t radiusPixels = static_cast<uint16_t>(radius * std::min(width, height) / 2);
    
    for (uint16_t y = 0; y < height; y++) {
        for (uint16_t x = 0; x < width; x++) {
            float distance = calculateDistance(x, y, centerX, centerY);
            
            if (distance <= radiusPixels) {
                // Calculate angle from center
                float angle = atan2f(static_cast<float>(y - centerY), static_cast<float>(x - centerX));
                angle = fmod(angle + progress * 2.0f * M_PI, 2.0f * M_PI);
                
                // Create a rotating highlight
                float highlight = (sinf(angle * 4.0f) + 1.0f) / 2.0f;
                setPixel(x, y, RGBColor(0, 0, 0).blend(color, highlight));
            }
        }
    }
}

void VirtualCanvas::drawRadialSweep(const RGBColor& color, AnimationDirection direction, float progress) {
    uint16_t centerX = width / 2;
    uint16_t centerY = height / 2;
    
    for (uint16_t y = 0; y < height; y++) {
        for (uint16_t x = 0; x < width; x++) {
            float distance = calculateDistance(x, y, centerX, centerY);
            float maxDistance = calculateDistance(0, 0, centerX, centerY);
            float normalizedDistance = distance / maxDistance;
            
            // Create a radial sweep effect
            float sweepValue = 0.0f;
            
            switch (direction) {
                case AnimationDirection::RADIAL_OUT:
                    sweepValue = normalizedDistance - progress;
                    break;
                case AnimationDirection::RADIAL_IN:
                    sweepValue = progress - normalizedDistance;
                    break;
                default:
                    sweepValue = 0.0f;
                    break;
            }
            
            // Normalize sweep value
            sweepValue = fmod(sweepValue, 1.0f);
            if (sweepValue < 0.0f) sweepValue += 1.0f;
            
            // Create a wave-like effect at the sweep position
            float wave = sinf(sweepValue * 2.0f * M_PI * 3.0f) * 0.5f + 0.5f;
            setPixel(x, y, RGBColor(0, 0, 0).blend(color, wave));
        }
    }
}

RGBColor VirtualCanvas::sampleLED(uint8_t ledIndex, uint8_t numLeds, uint16_t startAngle) const {
    uint16_t x, y;
    calculateLEDPosition(ledIndex, numLeds, startAngle, x, y);
    return getPixel(x, y);
}

uint32_t VirtualCanvas::getIndex(uint16_t x, uint16_t y) const {
    return y * width + x;
}

bool VirtualCanvas::isValidPosition(uint16_t x, uint16_t y) const {
    return x < width && y < height;
}

float VirtualCanvas::calculateDistance(uint16_t x, uint16_t y, uint16_t centerX, uint16_t centerY) const {
    float dx = static_cast<float>(x - centerX);
    float dy = static_cast<float>(y - centerY);
    return sqrtf(dx * dx + dy * dy);
}

void VirtualCanvas::calculateLEDPosition(uint8_t ledIndex, uint8_t numLeds, uint16_t startAngle,
                                       uint16_t& x, uint16_t& y) const {
    // Calculate LED position on the canvas
    // Assuming LEDs are arranged in a circle around the center
    
    float angle = (static_cast<float>(ledIndex) / numLeds) * 2.0f * M_PI + 
                  (static_cast<float>(startAngle) * M_PI / 180.0f);
    
    // Calculate radius (LEDs are positioned at 40% of canvas radius)
    float radius = std::min(width, height) * 0.4f;
    
    // Calculate center
    uint16_t centerX = width / 2;
    uint16_t centerY = height / 2;
    
    // Calculate LED position
    x = static_cast<uint16_t>(centerX + radius * cosf(angle));
    y = static_cast<uint16_t>(centerY + radius * sinf(angle));
    
    // Clamp to canvas bounds
    x = std::min(x, static_cast<uint16_t>(width - 1));
    y = std::min(y, static_cast<uint16_t>(height - 1));
}

RGBColor VirtualCanvas::hsvToRgb(float h, float s, float v) const {
    // Normalize hue to 0-360
    h = fmod(h, 360.0f);
    if (h < 0.0f) h += 360.0f;
    
    float c = v * s;
    float x = c * (1.0f - fabsf(fmodf(h / 60.0f, 2.0f) - 1.0f));
    float m = v - c;
    
    float r, g, b;
    
    if (h < 60.0f) {
        r = c; g = x; b = 0.0f;
    } else if (h < 120.0f) {
        r = x; g = c; b = 0.0f;
    } else if (h < 180.0f) {
        r = 0.0f; g = c; b = x;
    } else if (h < 240.0f) {
        r = 0.0f; g = x; b = c;
    } else if (h < 300.0f) {
        r = x; g = 0.0f; b = c;
    } else {
        r = c; g = 0.0f; b = x;
    }
    
    return RGBColor(
        static_cast<uint8_t>((r + m) * 255.0f),
        static_cast<uint8_t>((g + m) * 255.0f),
        static_cast<uint8_t>((b + m) * 255.0f)
    );
} 

// MultiGradient method implementations
RGBColor MultiGradient::getColorAt(float position) const {
    if (stops.empty()) {
        return RGBColor(0, 0, 0);
    }
    
    if (position <= 0.0f) {
        return stops.front().color;
    }
    
    if (position >= 1.0f) {
        return stops.back().color;
    }
    
    // Find the two stops that bracket the position
    for (size_t i = 0; i < stops.size() - 1; i++) {
        if (position >= stops[i].position && position <= stops[i + 1].position) {
            float t = (position - stops[i].position) / (stops[i + 1].position - stops[i].position);
            return stops[i].color.blend(stops[i + 1].color, t);
        }
    }
    
    return stops.front().color;
}

MultiGradient MultiGradient::createRainbow() {
    MultiGradient rainbow;
    // Create a true circular rainbow - start with red-orange and end with violet-red
    // This gives each color equal space and smooth transitions
    rainbow.addStop(0.0f, RGBColor(255, 0, 0));      // Red
    rainbow.addStop(0.14f, RGBColor(255, 127, 0));   // Orange
    rainbow.addStop(0.28f, RGBColor(255, 255, 0));   // Yellow
    rainbow.addStop(0.42f, RGBColor(0, 255, 0));     // Green
    rainbow.addStop(0.56f, RGBColor(0, 0, 255));     // Blue
    rainbow.addStop(0.70f, RGBColor(75, 0, 130));    // Indigo
    rainbow.addStop(0.84f, RGBColor(148, 0, 211));   // Violet
    rainbow.addStop(1.0f, RGBColor(255, 0, 0));      // Red (smoothly blends from violet)
    return rainbow;
}

MultiGradient MultiGradient::createFire() {
    MultiGradient fire;
    fire.addStop(0.0f, RGBColor(255, 0, 0));      // Red
    fire.addStop(0.3f, RGBColor(255, 69, 0));     // Orange-red
    fire.addStop(0.6f, RGBColor(255, 140, 0));    // Dark orange
    fire.addStop(1.0f, RGBColor(255, 215, 0));    // Gold
    return fire;
}

MultiGradient MultiGradient::createOcean() {
    MultiGradient ocean;
    ocean.addStop(0.0f, RGBColor(0, 105, 148));   // Deep blue
    ocean.addStop(0.3f, RGBColor(0, 191, 255));   // Deep sky blue
    ocean.addStop(0.6f, RGBColor(135, 206, 235)); // Sky blue
    ocean.addStop(1.0f, RGBColor(173, 216, 230)); // Light blue
    return ocean;
}

MultiGradient MultiGradient::createMultiColor(const std::vector<RGBColor>& colors, bool seamless, float blendLevel) {
    MultiGradient gradient;
    
    if (colors.empty()) {
        return gradient;
    }
    
    if (colors.size() == 1) {
        gradient.addStop(0.0f, colors[0]);
        gradient.addStop(1.0f, colors[0]);
        return gradient;
    }
    
    // Calculate spacing between colors
    float spacing = 1.0f / (colors.size() - 1);
    
    // Add color stops with proper spacing
    for (size_t i = 0; i < colors.size(); i++) {
        float position = i * spacing;
        gradient.addStop(position, colors[i]);
    }
    
    // If seamless, add the first color at the end for smooth blending
    if (seamless && colors.size() > 1) {
        // Adjust the last color position to leave room for blending
        float lastPosition = 1.0f - blendLevel;
        gradient.addStop(lastPosition, colors.back());
        
        // Add the first color at the end for seamless loop
        gradient.addStop(1.0f, colors.front());
    }
    
    return gradient;
} 