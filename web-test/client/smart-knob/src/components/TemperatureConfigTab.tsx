import React, { useState } from 'react'
import { useGetTemperatureConfigQuery, useSetTemperatureConfigMutation } from '../hooks/api'

export const TemperatureConfigTab = () => {
  const [formData, setFormData] = useState({
    warningTemp: 0,
    criticalTemp: 0,
    autoShutdown: false,
  })

  // Get current config
  const { data: currentConfig, loading: configLoading, error: configError } = useGetTemperatureConfigQuery({
    variables: { deviceId: "default-device" }
  })

  // Set config mutation
  const [setTemperatureConfig, { loading }] = useSetTemperatureConfigMutation()

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      await setTemperatureConfig({
        variables: {
          config: {
            warningTemp: formData.warningTemp,
            criticalTemp: formData.criticalTemp,
            autoShutdown: formData.autoShutdown,
          }
        }
      })
      alert('Temperature configuration updated successfully!')
    } catch (error) {
      console.error('Failed to update temperature config:', error)
      alert('Failed to update temperature configuration')
    }
  }

  const loadCurrentConfig = () => {
    if (currentConfig?.currentTemperatureConfig) {
      const config = currentConfig.currentTemperatureConfig
      setFormData({
        warningTemp: config.warningTemp,
        criticalTemp: config.criticalTemp,
        autoShutdown: config.autoShutdown,
      })
    }
  }

  return (
    <div className="temperature-config">
      <h3>Temperature Configuration</h3>
      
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
      {currentConfig?.currentTemperatureConfig && !configError && (
        <div className="current-config-display">
          <p><strong>Warning Temperature:</strong> {currentConfig.currentTemperatureConfig.warningTemp}°C</p>
          <p><strong>Critical Temperature:</strong> {currentConfig.currentTemperatureConfig.criticalTemp}°C</p>
          <p><strong>Auto Shutdown:</strong> {currentConfig.currentTemperatureConfig.autoShutdown ? 'Enabled' : 'Disabled'}</p>
          <p><strong>Active:</strong> {currentConfig.currentTemperatureConfig.isActive ? 'Yes' : 'No'}</p>
        </div>
      )}
      
      {!currentConfig?.currentTemperatureConfig && !configLoading && !configError && (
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
         currentConfig?.currentTemperatureConfig ? 'Refetch Config' : 'Load Current Config'}
      </button>
      
      {/* Configuration Form - Only show if we have current config */}
      {currentConfig?.currentTemperatureConfig && !configError && (
        <form onSubmit={handleSubmit} className="config-form">
        <div className="form-group">
          <label htmlFor="warningTemp">Warning Temperature (°C):</label>
          <input
            type="number"
            id="warningTemp"
            value={formData.warningTemp}
            onChange={(e) => handleInputChange('warningTemp', parseFloat(e.target.value))}
            min="0"
            max="100"
            step="0.1"
          />
          <small>Temperature at which warnings start</small>
        </div>

        <div className="form-group">
          <label htmlFor="criticalTemp">Critical Temperature (°C):</label>
          <input
            type="number"
            id="criticalTemp"
            value={formData.criticalTemp}
            onChange={(e) => handleInputChange('criticalTemp', parseFloat(e.target.value))}
            min="0"
            max="100"
            step="0.1"
          />
          <small>Temperature at which emergency shutdown occurs</small>
        </div>

        <div className="form-group">
          <label>
            <input
              type="checkbox"
              checked={formData.autoShutdown}
              onChange={(e) => handleInputChange('autoShutdown', e.target.checked)}
            />
            Enable Auto Shutdown
          </label>
          <small>Automatically shutdown motor when critical temperature is reached</small>
        </div>

        {/* Temperature Status Display */}
        <div className="temperature-status">
          <h4>Temperature Status</h4>
          <div className="status-indicators">
            <div className="status-item">
              <span className="status-label">Normal:</span>
              <span className="status-value">&lt; {formData.warningTemp}°C</span>
            </div>
            <div className="status-item warning">
              <span className="status-label">Warning:</span>
              <span className="status-value">{formData.warningTemp}°C - {formData.criticalTemp}°C</span>
            </div>
            <div className="status-item critical">
              <span className="status-label">Critical:</span>
              <span className="status-value">&gt; {formData.criticalTemp}°C</span>
              {formData.autoShutdown && <span className="shutdown-note">(Auto Shutdown)</span>}
            </div>
          </div>
        </div>

        <button 
          type="submit" 
          disabled={loading}
          className="submit-button"
        >
          {loading ? 'Updating...' : 'Update Temperature Configuration'}
        </button>
        </form>
      )}
    </div>
  )
}
