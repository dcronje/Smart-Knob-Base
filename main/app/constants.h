#pragma once

// LED GPIO pin for the light ring
#define LED_GPIO_PIN 9

// MT6701 Magnetic Encoder GPIO pins
// Using SPI3_HOST to avoid conflicts with LED strip
#define MT6701_CS_GPIO 10    // Chip Select
#define MT6701_CLK_GPIO 11   // Clock  
#define MT6701_DATA_GPIO 12  // Data (MISO)

// TMC6300 Motor Driver GPIO pins
// 3-phase BLDC motor control
#define MOTOR_PHASE_A_LOW_GPIO 5   // Phase A low-side switch
#define MOTOR_PHASE_A_HIGH_GPIO 7  // Phase A high-side switch
#define MOTOR_PHASE_B_LOW_GPIO 3   // Phase B low-side switch
#define MOTOR_PHASE_B_HIGH_GPIO 8  // Phase B high-side switch
#define MOTOR_PHASE_C_LOW_GPIO 4   // Phase C low-side switch
#define MOTOR_PHASE_C_HIGH_GPIO 6  // Phase C high-side switch
#define MOTOR_ENABLE_GPIO 2        // Motor enable/disable
#define MOTOR_FAULT_GPIO 1         // Fault detection input

// DS18B20 Temperature Sensor GPIO pin
#define TEMP_SENSOR_GPIO 14  // OneWire temperature sensor

// Note: Adjust these GPIO pin numbers to match your hardware setup
// Make sure these pins don't conflict with other peripherals
// Using SPI3_HOST to avoid conflicts with LED strip (which might use SPI2) 