#pragma once
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "esp_err.h"
#include "esp_log.h"

// Task configuration
#define ANGLE_SENSOR_SERVICE_TASK_STACK_SIZE 4096
#define ANGLE_SENSOR_SERVICE_TASK_PRIORITY   3

// Task entry & cleanup
void angleSensorServiceTask(void* params);
void cleanupAngleSensorService();

// Service interface
bool     isAngleSensorServiceInitialized();
float    getCurrentAngle();         // degrees 0..360
uint16_t getCurrentRawPosition();   // 0..16383
bool     getAngleSensorError();

// HW helpers
esp_err_t initAngleSensorSPI();
esp_err_t readAngleSensorData(uint16_t* raw_angle);
float     convertRawToAngle(uint16_t raw_value);
