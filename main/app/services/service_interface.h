#pragma once

#include "esp_err.h"

/**
 * @brief Common interface for all services
 * 
 * All services should implement this interface to ensure consistent
 * initialization, startup, and shutdown patterns.
 */
class ServiceInterface {
public:
    virtual ~ServiceInterface() = default;

    /**
     * @brief Initialize the service with configuration
     * 
     * This method should:
     * - Validate configuration parameters
     * - Initialize internal state
     * - Set up any required resources (but not start tasks)
     * 
     * @return ESP_OK on success, error code on failure
     */
    virtual esp_err_t initialize() = 0;

    /**
     * @brief Start the service
     * 
     * This method should:
     * - Create and start any required tasks
     * - Begin service operations
     * - Set service as ready for use
     * 
     * @return ESP_OK on success, error code on failure
     */
    virtual esp_err_t startService() = 0;

    /**
     * @brief Stop the service
     * 
     * This method should:
     * - Stop any running tasks
     * - Clean up resources
     * - Set service as stopped
     * 
     * @return ESP_OK on success, error code on failure
     */
    virtual esp_err_t stopService() = 0;

    /**
     * @brief Check if service is ready for use
     * 
     * @return true if service is initialized and started, false otherwise
     */
    virtual bool isReady() const = 0;

    /**
     * @brief Get service name for logging
     * 
     * @return const char* service name
     */
    virtual const char* getServiceName() const = 0;
};
