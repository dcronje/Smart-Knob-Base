import React from 'react'
import { FormField } from '../forms/ConfigForm'
import './DetentsTestConfigPanel.css'

interface DetentsTestConfig {
  detentCount: number
  strength: number
  startAngle: number
  firstEndStop: number | null
  secondEndStop: number | null
}

interface DetentsTestConfigPanelProps {
  config: DetentsTestConfig
  configId: string
  configLoading: boolean
  lastSendError: string | null
  lastSendSuccess: boolean
  onConfigChange: (field: keyof DetentsTestConfig, value: any) => void
  onRetry: () => void
}

export const DetentsTestConfigPanel: React.FC<DetentsTestConfigPanelProps> = ({
  config,
  configId,
  configLoading,
  lastSendError,
  lastSendSuccess,
  onConfigChange,
  onRetry
}) => {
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
          <span className="status-ready">✅ Config auto-sent to device</span>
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
          <FormField
            label="Detent Count"
            type="number"
            value={config.detentCount}
            onChange={(value) => onConfigChange('detentCount', value)}
            min={1}
            max={360}
          />
          
          <FormField
            label="Strength"
            type="number"
            value={config.strength}
            onChange={(value) => onConfigChange('strength', value)}
            min={0}
            max={5}
            step={0.1}
          />
          
          <FormField
            label="Start Angle"
            type="number"
            value={config.startAngle}
            onChange={(value) => onConfigChange('startAngle', value)}
            min={0}
            max={360}
            step={0.1}
          />
          
          <FormField
            label="First End Stop"
            type="number"
            value={config.firstEndStop || ''}
            onChange={(value) => onConfigChange('firstEndStop', value || null)}
            min={0}
            max={360}
            step={0.1}
            placeholder="Leave empty for no end stop"
          />
          
          <FormField
            label="Second End Stop"
            type="number"
            value={config.secondEndStop || ''}
            onChange={(value) => onConfigChange('secondEndStop', value || null)}
            min={0}
            max={360}
            step={0.1}
            placeholder="Leave empty for no end stop"
          />
        </>
      )}
    </div>
  )
}
