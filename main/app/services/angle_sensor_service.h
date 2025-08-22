#pragma once
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "freertos/semphr.h"
#include "esp_err.h"
#include "esp_log.h"

// ===== Task configuration =====
#define ANGLE_SENSOR_SERVICE_TASK_STACK_SIZE 4096
#define ANGLE_SENSOR_SERVICE_TASK_PRIORITY   3

// ===== Task entry & cleanup =====
void angleSensorServiceTask(void* params);
void cleanupAngleSensorService();

// ===== Legacy service interface (kept for drop-in compatibility) =====
bool     isAngleSensorServiceInitialized();
float    getCurrentAngle();         // degrees 0..360 (filtered)
uint16_t getCurrentRawPosition();   // 0..16383 last raw
bool     getAngleSensorError();

// ===== New high-fidelity getters =====
float    getFilteredAngleRad();         // radians [0..2π)
float    getUnwrappedAngleRad();        // radians, multi-turn
float    getVelocityRadPerSec();        // filtered ω
void     setAngleFilterAlpha(float a);  // 0..1 (default 0.15)
void     setAngleStartOffsetRad(float off); // virtual offset applied to reported angles

// ===== HW helpers (unchanged) =====
esp_err_t initAngleSensorSPI();
esp_err_t readAngleSensorData(uint16_t* raw_angle);
float     convertRawToAngle(uint16_t raw_value);
