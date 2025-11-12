import React from 'react'
import './DetentsTestConfigPanel.css'

// Status Icons
const SuccessIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"></polyline>
  </svg>
)

const ErrorIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"></line>
    <line x1="6" y1="6" x2="18" y2="18"></line>
  </svg>
)

const LoadingIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
  </svg>
)

const PendingIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"></circle>
    <polyline points="12 6 12 12 16 14"></polyline>
  </svg>
)

interface VolumeTestConfig {
  revolutionOffset: number
  detentsEnabled: boolean
  detentsPerPercent: number
  strength: number
  startAngle: number
}

interface VolumeTestConfigPanelProps {
  config: VolumeTestConfig
  configId: string
  configLoading: boolean
  lastSendError: string | null
  lastSendSuccess: boolean
  hasChanges: boolean
  onConfigChange: (field: keyof VolumeTestConfig, value: any) => void
  onSendConfig: () => void
  onRetry: () => void
}

export const VolumeTestConfigPanel: React.FC<VolumeTestConfigPanelProps> = ({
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
  return (
    <div className="detents-test-config-panel">
      {/* Status indicator */}
      <div className="config-status">
        {configLoading ? (
          <span className="status-sending">
            <LoadingIcon />
            <span>Sending config to device...</span>
          </span>
        ) : lastSendError ? (
          <div className="status-error-container">
            <span className="status-error">
              <ErrorIcon />
              <span>{lastSendError}</span>
            </span>
            <button 
              className="retry-button"
              onClick={onRetry}
              disabled={configLoading}
            >
              Retry Sending Config
            </button>
          </div>
        ) : lastSendSuccess ? (
          <span className="status-ready">
            <SuccessIcon />
            <span>Config sent to device</span>
          </span>
        ) : (
          <span className="status-pending">
            <PendingIcon />
            <span>Ready to send config</span>
          </span>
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

          {/* Revolution Offset Slider */}
          <div className="slider-group">
            <label className="slider-label">
              Revolution Offset: {config.revolutionOffset}
            </label>
            <input
              type="range"
              min="0"
              max="5"
              step="1"
              value={config.revolutionOffset}
              onChange={(e) => onConfigChange('revolutionOffset', parseInt(e.target.value))}
              className="slider"
            />
          </div>

          {/* Enable Detents Checkbox */}
          <div className="checkbox-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={config.detentsEnabled}
                onChange={(e) => onConfigChange('detentsEnabled', e.target.checked)}
                className="checkbox-input"
              />
              <span>Enable Detents</span>
            </label>
          </div>

          {/* Detents Per Percent Slider (only if detents enabled) */}
          {config.detentsEnabled && (
            <div className="slider-group">
              <label className="slider-label">
                Detents Per Percent: {config.detentsPerPercent.toFixed(1)}
              </label>
              <input
                type="range"
                min="0.5"
                max="10"
                step="0.5"
                value={config.detentsPerPercent}
                onChange={(e) => onConfigChange('detentsPerPercent', parseFloat(e.target.value))}
                className="slider"
              />
              <div className="slider-hint">
                Total detents: {Math.round(100 * config.detentsPerPercent)}
              </div>
            </div>
          )}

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

          {/* Send Config Button */}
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

