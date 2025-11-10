#pragma once

// Centralized board pin mapping for ESP32-S3-WROOM-1U-N16R
// Update this structure if the hardware pinout changes.
struct BoardPins {
    // UART to display
    int uart_tx; // IO1
    int uart_rx; // IO2

    // LED ring power and data
    int led_enable; // IO42 (active high load switch)
    int led_data;   // IO41 (WS2812/LED signal)

    // MT6701 magnetic encoder (SSI/SPI-like)
    int mt6701_csn;  // IO38
    int mt6701_clk;  // IO39
    int mt6701_do;   // IO40 (MISO)

    // TMC6300 3-phase driver pins
    int uh; // IO48 (Phase U high)
    int vh; // IO47 (Phase V high)
    int wh; // IO21 (Phase W high)
    int ul; // IO14 (Phase U low)
    int vl; // IO12 (Phase V low)
    int wl; // IO13 (Phase W low)
    int en; // IO11 (enable, active high; drive low to clear faults)
    int diag; // IO10 (fault/diagnostic input)

    // Sensing
    int temp_motor;   // IO9 (ADC)
    int usb_vbus_sense; // IO18 (ADC or digital)
};

static constexpr BoardPins BOARD_PINS = {
    // UART
    .uart_tx = 1,
    .uart_rx = 2,
    // LED
    .led_enable = 42,
    .led_data = 41,
    // MT6701
    .mt6701_csn = 38,
    .mt6701_clk = 39,
    .mt6701_do = 40,
    // TMC6300
    .uh = 48,
    .vh = 47,
    .wh = 21,
    .ul = 14,
    .vl = 12,
    .wl = 13,
    .en = 11,
    .diag = 10,
    // Sensing
    .temp_motor = 9,
    .usb_vbus_sense = 18,
};

// Backward-compatibility aliases (temporary). Prefer using BOARD_PINS.
#define LED_GPIO_PIN BOARD_PINS.led_enable
#define MOTOR_FAULT_GPIO BOARD_PINS.diag