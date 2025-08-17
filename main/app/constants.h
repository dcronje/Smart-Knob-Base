#pragma once

// LED GPIO pin for the light ring
#define LED_GPIO_PIN 9

// MT6701 Magnetic Encoder GPIO pins
// Using SPI3_HOST to avoid conflicts with LED strip
#define MT6701_CS_GPIO 10    // Chip Select
#define MT6701_CLK_GPIO 11   // Clock  
#define MT6701_DATA_GPIO 12  // Data (MISO)

// Note: Adjust these GPIO pin numbers to match your hardware setup
// Make sure these pins don't conflict with other peripherals
// Using SPI3_HOST to avoid conflicts with LED strip (which might use SPI2) 