#pragma once

// Temperature status enum (shared between temperature monitor and motor services)
enum TemperatureStatus {
    TEMP_NORMAL,        // Temperature is safe
    TEMP_WARNING,       // Temperature is high, reduce torque
    TEMP_CRITICAL,      // Temperature is critical, shutdown
    TEMP_COOLDOWN       // Temperature has cooled down, resume normal
};

// Temperature data structure for queue communication
struct TemperatureData {
    float temperature;           // Current temperature in °C
    TemperatureStatus status;    // Temperature status
    uint32_t timestamp;         // Timestamp of reading
};
