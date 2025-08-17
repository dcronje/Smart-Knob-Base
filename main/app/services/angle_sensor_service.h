#pragma once

#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "freertos/semphr.h"

#include "esp_log.h"

// Task configuration
#define ANGLE_SENSOR_SERVICE_TASK_STACK_SIZE 4096
#define ANGLE_SENSOR_SERVICE_TASK_PRIORITY 3



// Service task function
void angleSensorServiceTask(void* params);

// Cleanup function
void cleanupAngleSensorService();

// Service interface functions
bool isAngleSensorServiceInitialized();
float getCurrentAngle();
uint16_t getCurrentRawPosition();
bool getAngleSensorError();

// ESP32-S3 specific functions
esp_err_t initAngleSensorSPI();
esp_err_t readAngleSensorData(uint16_t* raw_angle);
float convertRawToAngle(uint16_t raw_value); 