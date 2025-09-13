import React, { useState } from 'react'
import { useGetHapticsConfigQuery, useSetHapticsConfigMutation } from '../hooks/api'

export const HapticsConfigTab = () => {
  const [formData, setFormData] = useState({
    configId: 'TEST_CFG',
    angle: 180,
    detentCount: 64,
    snapDetents: false,
    strength: 1.5,
    firstEndStop: null as number | null,
    secondEndStop: null as number | null,
    globalAngleRevolutionsOffset: null as number | null,
  })

  // Get current config
  const { data: currentConfig } = useGetHapticsConfigQuery({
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
        detentCount: config.detentCount || 64,
        snapDetents: config.snapDetents || false,
        strength: config.strength || 1.5,
        firstEndStop: config.firstEndStop,
        secondEndStop: config.secondEndStop,
        globalAngleRevolutionsOffset: config.globalAngleRevolutionsOffset,
      })
    }
  }

  return (
    <div className="haptics-config">
      <div className="config-section">
        <h3>Haptics Configuration</h3>
        
        {/* Current Config Display */}
        {currentConfig?.currentHapticsConfig && (
          <div className="current-config">
            <h4>Current Configuration</h4>
            <div className="config-display">
              <p><strong>Angle:</strong> {currentConfig.currentHapticsConfig.angle}°</p>
              <p><strong>Detents:</strong> {currentConfig.currentHapticsConfig.detentCount || 'None'}</p>
              <p><strong>Snap Detents:</strong> {currentConfig.currentHapticsConfig.snapDetents ? 'Yes' : 'No'}</p>
              <p><strong>Strength:</strong> {currentConfig.currentHapticsConfig.strength || 'Default'}</p>
              <p><strong>Active:</strong> {currentConfig.currentHapticsConfig.isActive ? 'Yes' : 'No'}</p>
            </div>
            <button 
              type="button" 
              onClick={loadCurrentConfig}
              className="load-button"
            >
              Load Current Config
            </button>
          </div>
        )}
        
        {/* Configuration Form */}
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
      </div>
    </div>
  )
}
