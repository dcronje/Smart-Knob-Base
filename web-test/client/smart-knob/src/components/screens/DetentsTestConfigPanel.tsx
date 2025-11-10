import React from 'react'
import './DetentsTestConfigPanel.css'

interface DetentsTestConfig {
  detentCount: number
  strength: number
  startAngle: number
  firstEndStop: number | null
  secondEndStop: number | null
  globalAngleRevolutionsOffset: number | null
}

interface DetentsTestConfigPanelProps {
  config: DetentsTestConfig
  configId: string
  configLoading: boolean
  lastSendError: string | null
  lastSendSuccess: boolean
  hasChanges: boolean
  onConfigChange: (field: keyof DetentsTestConfig, value: any) => void
  onSendConfig: () => void
  onRetry: () => void
}

export const DetentsTestConfigPanel: React.FC<DetentsTestConfigPanelProps> = ({
  config,
  configId,
  configLoading,
  lastSendError,
  lastSendSuccess,
  hasChanges,
  onConfigChange,
  onSendConfig,
  onRetry
}) => {
  // Calculate max detent count based on end stops
  const getMaxDetentCount = () => {
    if (config.firstEndStop !== null && config.secondEndStop !== null) {
      return Math.floor(Math.abs(config.secondEndStop - config.firstEndStop))
    }
    return 360
  }

  const maxDetentCount = getMaxDetentCount()

  return (
    <div className="detents-test-config-panel">
      {/* Status indicator */}
      <div className="config-status">
        {configLoading ? (
          <span className="status-sending">🔄 Sending config to device...</span>
        ) : lastSendError ? (
          <div className="status-error-container">
            <span className="status-error">❌ {lastSendError}</span>
            <button 
              className="retry-button"
              onClick={onRetry}
              disabled={configLoading}
            >
              Retry Sending Config
            </button>
          </div>
        ) : lastSendSuccess ? (
          <span className="status-ready">✅ Config sent to device</span>
        ) : (
          <span className="status-pending">⏳ Ready to send config</span>
        )}
      </div>
      
      {/* Config ID indicator */}
      <div className="config-id-display">
        <span className="config-id-label">Config ID:</span>
        <span className="config-id-value">{configId}</span>
      </div>
      
      {/* Configuration Form - Only show if no error */}
      {!lastSendError && (
        <>
          {/* Start Angle Slider */}
          <div className="slider-group">
            <label className="slider-label">
              Start Angle: {config.startAngle}°
            </label>
            <input
              type="range"
              min="0"
              max="360"
              step="1"
              value={config.startAngle}
              onChange={(e) => onConfigChange('startAngle', parseInt(e.target.value))}
              className="slider"
            />
          </div>

          {/* Detent Count Slider */}
          <div className="slider-group">
            <label className="slider-label">
              Detent Count: {config.detentCount}
            </label>
            <input
              type="range"
              min="1"
              max={maxDetentCount}
              step="1"
              value={config.detentCount}
              onChange={(e) => onConfigChange('detentCount', parseInt(e.target.value))}
              className="slider"
            />
          </div>

          {/* Strength Slider */}
          <div className="slider-group">
            <label className="slider-label">
              Strength: {config.strength.toFixed(1)}
            </label>
            <input
              type="range"
              min="0.5"
              max="3"
              step="0.1"
              value={config.strength}
              onChange={(e) => onConfigChange('strength', parseFloat(e.target.value))}
              className="slider"
            />
          </div>

          {/* First End Stop */}
          <div className="checkbox-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={config.firstEndStop !== null}
                onChange={(e) => onConfigChange('firstEndStop', e.target.checked ? 0 : null)}
                className="checkbox"
              />
              Enable First End Stop
            </label>
            {config.firstEndStop !== null && (
              <div className="slider-group">
                <label className="slider-label">
                  First End Stop: {config.firstEndStop}°
                </label>
                <input
                  type="range"
                  min="0"
                  max="360"
                  step="1"
                  value={config.firstEndStop}
                  onChange={(e) => onConfigChange('firstEndStop', parseInt(e.target.value))}
                  className="slider"
                />
              </div>
            )}
          </div>

          {/* Second End Stop */}
          <div className="checkbox-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={config.secondEndStop !== null}
                onChange={(e) => onConfigChange('secondEndStop', e.target.checked ? 360 : null)}
                className="checkbox"
                disabled={config.firstEndStop === null}
              />
              Enable Second End Stop
            </label>
            {config.secondEndStop !== null && (
              <div className="slider-group">
                <label className="slider-label">
                  Second End Stop: {config.secondEndStop}°
                </label>
                <input
                  type="range"
                  min="0"
                  max="360"
                  step="1"
                  value={config.secondEndStop}
                  onChange={(e) => onConfigChange('secondEndStop', parseInt(e.target.value))}
                  className="slider"
                />
              </div>
            )}
          </div>

          {/* Global Angle Revolutions Offset */}
          <div className="checkbox-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={config.globalAngleRevolutionsOffset !== null}
                onChange={(e) => onConfigChange('globalAngleRevolutionsOffset', e.target.checked ? 0 : null)}
                className="checkbox"
                disabled={config.firstEndStop === null}
              />
              Enable Multi-Revolution Mode
            </label>
            {config.globalAngleRevolutionsOffset !== null && (
              <div className="slider-group">
                <label className="slider-label">
                  Revolutions Offset: {config.globalAngleRevolutionsOffset}
                </label>
                <input
                  type="range"
                  min="0"
                  max="5"
                  step="1"
                  value={config.globalAngleRevolutionsOffset}
                  onChange={(e) => onConfigChange('globalAngleRevolutionsOffset', parseInt(e.target.value))}
                  className="slider"
                  disabled={config.firstEndStop === null}
                />
              </div>
            )}
          </div>

          {/* Send Config Button - Only show when there are changes */}
          {hasChanges && (
            <button 
              className="send-config-button"
              onClick={onSendConfig}
              disabled={configLoading}
            >
              {configLoading ? 'Sending...' : 'Send Config to Device'}
            </button>
          )}
        </>
      )}
    </div>
  )
}
