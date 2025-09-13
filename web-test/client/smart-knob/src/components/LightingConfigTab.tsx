import React, { useState } from 'react'
import { useGetLightingConfigQuery, useSetLightingConfigMutation } from '../hooks/api'

export const LightingConfigTab = () => {
  const [formData, setFormData] = useState({
    mode: 1,
    red: 255,
    green: 0,
    blue: 0,
    brightness: 100,
    animationSpeed: 50,
  })

  // Get current config
  const { data: currentConfig } = useGetLightingConfigQuery({
    variables: { deviceId: "default-device" }
  })

  // Set config mutation
  const [setLightingConfig, { loading }] = useSetLightingConfigMutation()

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      await setLightingConfig({
        variables: {
          config: {
            mode: formData.mode,
            red: formData.red,
            green: formData.green,
            blue: formData.blue,
            brightness: formData.brightness,
            animationSpeed: formData.animationSpeed,
          }
        }
      })
      alert('Lighting configuration updated successfully!')
    } catch (error) {
      console.error('Failed to update lighting config:', error)
      alert('Failed to update lighting configuration')
    }
  }

  const loadCurrentConfig = () => {
    if (currentConfig?.currentLightingConfig) {
      const config = currentConfig.currentLightingConfig
      setFormData({
        mode: config.mode,
        red: config.red,
        green: config.green,
        blue: config.blue,
        brightness: config.brightness,
        animationSpeed: config.animationSpeed,
      })
    }
  }

  const presetColors = [
    { name: 'Red', r: 255, g: 0, b: 0 },
    { name: 'Green', r: 0, g: 255, b: 0 },
    { name: 'Blue', r: 0, g: 0, b: 255 },
    { name: 'White', r: 255, g: 255, b: 255 },
    { name: 'Yellow', r: 255, g: 255, b: 0 },
    { name: 'Purple', r: 128, g: 0, b: 128 },
  ]

  return (
    <div className="lighting-config">
      <div className="config-section">
        <h3>Lighting Configuration</h3>
        
        {/* Current Config Display */}
        {currentConfig?.currentLightingConfig && (
          <div className="current-config">
            <h4>Current Configuration</h4>
            <div className="config-display">
              <p><strong>Mode:</strong> {currentConfig.currentLightingConfig.mode}</p>
              <p><strong>Color:</strong> RGB({currentConfig.currentLightingConfig.red}, {currentConfig.currentLightingConfig.green}, {currentConfig.currentLightingConfig.blue})</p>
              <p><strong>Brightness:</strong> {currentConfig.currentLightingConfig.brightness}%</p>
              <p><strong>Animation Speed:</strong> {currentConfig.currentLightingConfig.animationSpeed}</p>
              <p><strong>Active:</strong> {currentConfig.currentLightingConfig.isActive ? 'Yes' : 'No'}</p>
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
            <label htmlFor="mode">Lighting Mode:</label>
            <select
              id="mode"
              value={formData.mode}
              onChange={(e) => handleInputChange('mode', parseInt(e.target.value))}
            >
              <option value={0}>Off</option>
              <option value={1}>Solid</option>
              <option value={2}>Breathing</option>
              <option value={3}>Rainbow</option>
              <option value={4}>Pulse</option>
            </select>
          </div>

          <div className="form-group">
            <label>Color Presets:</label>
            <div className="color-presets">
              {presetColors.map((color) => (
                <button
                  key={color.name}
                  type="button"
                  className="color-preset"
                  style={{ backgroundColor: `rgb(${color.r}, ${color.g}, ${color.b})` }}
                  onClick={() => {
                    handleInputChange('red', color.r)
                    handleInputChange('green', color.g)
                    handleInputChange('blue', color.b)
                  }}
                  title={color.name}
                />
              ))}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="red">Red (0-255):</label>
            <input
              type="range"
              id="red"
              value={formData.red}
              onChange={(e) => handleInputChange('red', parseInt(e.target.value))}
              min="0"
              max="255"
            />
            <span className="range-value">{formData.red}</span>
          </div>

          <div className="form-group">
            <label htmlFor="green">Green (0-255):</label>
            <input
              type="range"
              id="green"
              value={formData.green}
              onChange={(e) => handleInputChange('green', parseInt(e.target.value))}
              min="0"
              max="255"
            />
            <span className="range-value">{formData.green}</span>
          </div>

          <div className="form-group">
            <label htmlFor="blue">Blue (0-255):</label>
            <input
              type="range"
              id="blue"
              value={formData.blue}
              onChange={(e) => handleInputChange('blue', parseInt(e.target.value))}
              min="0"
              max="255"
            />
            <span className="range-value">{formData.blue}</span>
          </div>

          <div className="form-group">
            <label htmlFor="brightness">Brightness (0-255):</label>
            <input
              type="range"
              id="brightness"
              value={formData.brightness}
              onChange={(e) => handleInputChange('brightness', parseInt(e.target.value))}
              min="0"
              max="255"
            />
            <span className="range-value">{formData.brightness}</span>
          </div>

          <div className="form-group">
            <label htmlFor="animationSpeed">Animation Speed (0-100):</label>
            <input
              type="range"
              id="animationSpeed"
              value={formData.animationSpeed}
              onChange={(e) => handleInputChange('animationSpeed', parseInt(e.target.value))}
              min="0"
              max="100"
            />
            <span className="range-value">{formData.animationSpeed}</span>
          </div>

          {/* Color Preview */}
          <div className="form-group">
            <label>Preview:</label>
            <div 
              className="color-preview"
              style={{ 
                backgroundColor: `rgb(${formData.red}, ${formData.green}, ${formData.blue})`,
                opacity: formData.brightness / 255
              }}
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="submit-button"
          >
            {loading ? 'Updating...' : 'Update Lighting Configuration'}
          </button>
        </form>
      </div>
    </div>
  )
}
