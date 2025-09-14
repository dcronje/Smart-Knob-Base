import React, { useState } from 'react'
import { useGetHapticsConfigQuery, useSetHapticsConfigMutation } from '../hooks/api'

export const HapticsConfigTab = () => {
  const [formData, setFormData] = useState({
    configId: '',
    angle: 0,
    detentCount: null as number | null,
    snapDetents: false,
    strength: null as number | null,
    firstEndStop: null as number | null,
    secondEndStop: null as number | null,
    globalAngleRevolutionsOffset: null as number | null,
  })

  // Get current config
  const { data: currentConfig, loading: configLoading, error: configError } = useGetHapticsConfigQuery({
    variables: { deviceId: "default-device" }
  })

  // Set config mutation
  const [setHapticsConfig, { loading }] = useSetHapticsConfigMutation()

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      await setHapticsConfig({
        variables: {
          config: {
            configId: formData.configId,
            angle: formData.angle,
            detentCount: formData.detentCount || undefined,
            snapDetents: formData.snapDetents || undefined,
            strength: formData.strength || undefined,
            firstEndStop: formData.firstEndStop || undefined,
            secondEndStop: formData.secondEndStop || undefined,
            globalAngleRevolutionsOffset: formData.globalAngleRevolutionsOffset || undefined,
          }
        }
      })
      alert('Haptics configuration updated successfully!')
    } catch (error) {
      console.error('Failed to update haptics config:', error)
      alert('Failed to update haptics configuration')
    }
  }

  const loadCurrentConfig = () => {
    if (currentConfig?.currentHapticsConfig) {
      const config = currentConfig.currentHapticsConfig
      setFormData({
        configId: 'LOADED_CFG',
        angle: config.angle,
        detentCount: config.detentCount || null,
        snapDetents: config.snapDetents || false,
        strength: config.strength || null,
        firstEndStop: config.firstEndStop || null,
        secondEndStop: config.secondEndStop || null,
        globalAngleRevolutionsOffset: config.globalAngleRevolutionsOffset || null,
      })
    }
  }

  return (
    <div className="haptics-config">
      <h3>Haptics Configuration</h3>
      
      {/* Current Config Display */}
      {configLoading && (
        <div className="config-status">
          <p>Loading current configuration...</p>
        </div>
      )}
      
      {configError && (
        <div className="config-status error">
          <p>Error loading configuration: {configError.message}</p>
        </div>
      )}
      
      {currentConfig?.currentHapticsConfig && (
        <div className="current-config-display">
          <p><strong>Angle:</strong> {currentConfig.currentHapticsConfig.angle}°</p>
          <p><strong>Detents:</strong> {currentConfig.currentHapticsConfig.detentCount || 'None'}</p>
          <p><strong>Snap Detents:</strong> {currentConfig.currentHapticsConfig.snapDetents ? 'Yes' : 'No'}</p>
          <p><strong>Strength:</strong> {currentConfig.currentHapticsConfig.strength || 'Default'}</p>
          <p><strong>Active:</strong> {currentConfig.currentHapticsConfig.isActive ? 'Yes' : 'No'}</p>
        </div>
      )}
      
      {!currentConfig?.currentHapticsConfig && !configLoading && !configError && (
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
         currentConfig?.currentHapticsConfig ? 'Refetch Config' : 'Load Current Config'}
      </button>
      
      {/* Configuration Form - Only show if we have current config */}
      {currentConfig?.currentHapticsConfig && !configError && (
        <form onSubmit={handleSubmit} className="config-form">
          <div className="form-group">
            <label htmlFor="configId">Configuration ID:</label>
            <input
              type="text"
              id="configId"
              value={formData.configId}
              onChange={(e) => handleInputChange('configId', e.target.value)}
              maxLength={10}
              placeholder="Max 10 characters"
            />
          </div>

          <div className="form-group">
            <label htmlFor="angle">Starting Angle (degrees):</label>
            <input
              type="number"
              id="angle"
              value={formData.angle}
              onChange={(e) => handleInputChange('angle', parseFloat(e.target.value))}
              min="0"
              max="360"
              step="0.1"
            />
          </div>

          <div className="form-group">
            <label htmlFor="detentCount">Detent Count:</label>
            <input
              type="number"
              id="detentCount"
              value={formData.detentCount || ''}
              onChange={(e) => handleInputChange('detentCount', e.target.value ? parseInt(e.target.value) : null)}
              min="1"
              max="360"
              placeholder="Leave empty for no detents"
            />
          </div>

          <div className="form-group">
            <label>
              <input
                type="checkbox"
                checked={formData.snapDetents}
                onChange={(e) => handleInputChange('snapDetents', e.target.checked)}
              />
              Snap Detents
            </label>
          </div>

          <div className="form-group">
            <label htmlFor="strength">Haptic Strength:</label>
            <input
              type="number"
              id="strength"
              value={formData.strength || ''}
              onChange={(e) => handleInputChange('strength', e.target.value ? parseFloat(e.target.value) : null)}
              min="0"
              max="2"
              step="0.1"
              placeholder="0.0 - 2.0"
            />
          </div>

          <div className="form-group">
            <label htmlFor="firstEndStop">First End Stop (degrees):</label>
            <input
              type="number"
              id="firstEndStop"
              value={formData.firstEndStop || ''}
              onChange={(e) => handleInputChange('firstEndStop', e.target.value ? parseFloat(e.target.value) : null)}
              min="0"
              max="360"
              step="0.1"
              placeholder="Leave empty for no end stop"
            />
          </div>

          <div className="form-group">
            <label htmlFor="secondEndStop">Second End Stop (degrees):</label>
            <input
              type="number"
              id="secondEndStop"
              value={formData.secondEndStop || ''}
              onChange={(e) => handleInputChange('secondEndStop', e.target.value ? parseFloat(e.target.value) : null)}
              min="0"
              max="360"
              step="0.1"
              placeholder="Leave empty for no end stop"
            />
          </div>

          <div className="form-group">
            <label htmlFor="globalAngleRevolutionsOffset">Global Angle Revolutions Offset:</label>
            <input
              type="number"
              id="globalAngleRevolutionsOffset"
              value={formData.globalAngleRevolutionsOffset || ''}
              onChange={(e) => handleInputChange('globalAngleRevolutionsOffset', e.target.value ? parseInt(e.target.value) : null)}
              min="0"
              placeholder="Additional revolutions"
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="submit-button"
          >
            {loading ? 'Updating...' : 'Update Haptics Configuration'}
          </button>
        </form>
      )}
    </div>
  )
}
