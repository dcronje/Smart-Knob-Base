import React, { useState } from 'react'
import { useGetMotorConfigQuery, useSetMotorConfigMutation } from '../hooks/api'

export const MotorConfigTab = () => {
  const [formData, setFormData] = useState({
    enabled: false,
    maxTorque: 0,
    velocityLimit: 0,
    pidGains: {
      kp: 0,
      ki: 0,
      kd: 0,
    }
  })

  // Get current config
  const { data: currentConfig, loading: configLoading, error: configError } = useGetMotorConfigQuery({
    variables: { deviceId: "default-device" }
  })

  // Set config mutation
  const [setMotorConfig, { loading }] = useSetMotorConfigMutation()

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handlePidChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      pidGains: {
        ...prev.pidGains,
        [field]: value
      }
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      await setMotorConfig({
        variables: {
          config: {
            enabled: formData.enabled,
            maxTorque: formData.maxTorque,
            velocityLimit: formData.velocityLimit,
            pidGains: formData.pidGains,
          }
        }
      })
      alert('Motor configuration updated successfully!')
    } catch (error) {
      console.error('Failed to update motor config:', error)
      alert('Failed to update motor configuration')
    }
  }

  const loadCurrentConfig = () => {
    if (currentConfig?.currentMotorConfig) {
      const config = currentConfig.currentMotorConfig
      setFormData({
        enabled: config.enabled,
        maxTorque: config.maxTorque,
        velocityLimit: config.velocityLimit,
        pidGains: config.pidGains || { kp: 0, ki: 0, kd: 0 },
      })
    }
  }

  return (
    <div className="motor-config">
      <h3>Motor Configuration</h3>
      
      {/* Loading State */}
      {configLoading && (
        <div className="config-status">
          <p>Loading current configuration...</p>
        </div>
      )}
      
      {/* Error State */}
      {configError && (
        <div className="config-status error">
          <p>Error loading configuration: {configError.message}</p>
        </div>
      )}
      
      {/* Current Config Display */}
      {currentConfig?.currentMotorConfig && !configError && (
        <div className="current-config-display">
          <p><strong>Enabled:</strong> {currentConfig.currentMotorConfig.enabled ? 'Yes' : 'No'}</p>
          <p><strong>Max Torque:</strong> {currentConfig.currentMotorConfig.maxTorque}</p>
          <p><strong>Velocity Limit:</strong> {currentConfig.currentMotorConfig.velocityLimit}</p>
          <p><strong>Calibration Status:</strong> {currentConfig.currentMotorConfig.calibrationStatus}</p>
          {currentConfig.currentMotorConfig.pidGains && (
            <div>
              <p><strong>PID Gains:</strong></p>
              <p>P: {currentConfig.currentMotorConfig.pidGains.kp}</p>
              <p>I: {currentConfig.currentMotorConfig.pidGains.ki}</p>
              <p>D: {currentConfig.currentMotorConfig.pidGains.kd}</p>
            </div>
          )}
          <p><strong>Active:</strong> {currentConfig.currentMotorConfig.isActive ? 'Yes' : 'No'}</p>
        </div>
      )}
      
      {!currentConfig?.currentMotorConfig && !configLoading && !configError && (
        <div className="config-status">
          <p>No configuration data available</p>
        </div>
      )}
      
      <button 
        type="button" 
        onClick={loadCurrentConfig}
        className="load-button"
        disabled={configLoading}
      >
        {configLoading ? 'Loading...' : 
         configError ? 'Retry Fetching Config' :
         currentConfig?.currentMotorConfig ? 'Refetch Config' : 'Load Current Config'}
      </button>
      
      {/* Configuration Form - Only show if we have current config */}
      {currentConfig?.currentMotorConfig && !configError && (
        <form onSubmit={handleSubmit} className="config-form">
        <div className="form-group">
          <label>
            <input
              type="checkbox"
              checked={formData.enabled}
              onChange={(e) => handleInputChange('enabled', e.target.checked)}
            />
            Motor Enabled
          </label>
        </div>

        <div className="form-group">
          <label htmlFor="maxTorque">Max Torque:</label>
          <input
            type="number"
            id="maxTorque"
            value={formData.maxTorque}
            onChange={(e) => handleInputChange('maxTorque', parseFloat(e.target.value))}
            min="0"
            max="10"
            step="0.1"
          />
        </div>

        <div className="form-group">
          <label htmlFor="velocityLimit">Velocity Limit:</label>
          <input
            type="number"
            id="velocityLimit"
            value={formData.velocityLimit}
            onChange={(e) => handleInputChange('velocityLimit', parseFloat(e.target.value))}
            min="0"
            max="10000"
            step="10"
          />
        </div>

        <div className="form-group">
          <label htmlFor="kp">Proportional Gain (Kp):</label>
          <input
            type="number"
            id="kp"
            value={formData.pidGains.kp}
            onChange={(e) => handlePidChange('kp', parseFloat(e.target.value))}
            min="0"
            max="10"
            step="0.1"
          />
        </div>

        <div className="form-group">
          <label htmlFor="ki">Integral Gain (Ki):</label>
          <input
            type="number"
            id="ki"
            value={formData.pidGains.ki}
            onChange={(e) => handlePidChange('ki', parseFloat(e.target.value))}
            min="0"
            max="1"
            step="0.01"
          />
        </div>

        <div className="form-group">
          <label htmlFor="kd">Derivative Gain (Kd):</label>
          <input
            type="number"
            id="kd"
            value={formData.pidGains.kd}
            onChange={(e) => handlePidChange('kd', parseFloat(e.target.value))}
            min="0"
            max="1"
            step="0.01"
          />
        </div>

        <button 
          type="submit" 
          disabled={loading}
          className="submit-button"
        >
          {loading ? 'Updating...' : 'Update Motor Configuration'}
        </button>
        </form>
      )}
    </div>
  )
}
