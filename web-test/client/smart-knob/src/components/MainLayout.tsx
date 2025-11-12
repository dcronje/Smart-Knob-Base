import { useEffect, useState } from 'react'
import { useEventsSubscription } from '../hooks/api'
import { DetentsTestScreen } from './screens/DetentsTestScreen'
import { DetentsTestConfigPanel } from './screens/DetentsTestConfigPanel'
import { useDetentsTestConfig } from './screens/useDetentsTestConfig'
import { ConfigPanel } from './ConfigPanel'
import { TemperatureDisplay } from './shared/TemperatureDisplay'
import { SystemStatus } from './shared/SystemStatus'
import './MainLayout.css'

type DisplayType = 'default' | 'detents-test'

export const MainLayout = () => {
  const [displayType, setDisplayType] = useState<DisplayType>('default')

  // Always call the hook to avoid conditional hook calls
  const detentsTestConfig = useDetentsTestConfig()
  
  // Subscribe to events for real-time angle updates
  const { data: eventsData } = useEventsSubscription()
  
  const renderDisplay = () => {
    switch (displayType) {
      case 'detents-test':
        return <DetentsTestScreen />
      case 'default':
      default:
        return (
          <div className="circle-container">
            <svg className="circle-svg" viewBox="0 0 200 200">
              {/* Simple circle background */}
              <circle
                cx="100"
                cy="100"
                r="90"
                fill="none"
                stroke="var(--color-bg-tertiary)"
                strokeWidth="2"
              />
            </svg>
          </div>
        )
    }
  }

  return (
    <div className="main-layout">
      {/* Left Panel - Screen Selector & Config */}
      <div className="left-panel">
        <div className="screen-selector">
          <label htmlFor="display-type">Display Type:</label>
          <select
            id="display-type"
            value={displayType}
            onChange={(e) => setDisplayType(e.target.value as DisplayType)}
            className="display-type-dropdown"
          >
            <option value="default">Default</option>
            <option value="detents-test">Detents Test</option>
          </select>
        </div>
        
        {/* Screen-specific Configuration */}
        {displayType === 'detents-test' && (
          <DetentsTestConfigPanel
            config={detentsTestConfig.config}
            configId={detentsTestConfig.configId}
            configLoading={detentsTestConfig.configLoading}
            lastSendError={detentsTestConfig.lastSendError}
            lastSendSuccess={detentsTestConfig.lastSendSuccess}
            hasChanges={detentsTestConfig.hasChanges}
            onConfigChange={detentsTestConfig.handleConfigChange}
            onSendConfig={detentsTestConfig.sendConfig}
            onRetry={detentsTestConfig.retrySendConfig}
          />
        )}
      </div>
      
      {/* Center Panel - Header + Main Content */}
      <div className="center-panel">
        {/* Header Space for warnings/messages */}
        <div className="center-header">
          <div className="header-content">
            <div className="header-spacer"></div>
            <SystemStatus deviceId="default" />
            <TemperatureDisplay deviceId="default" />
          </div>
        </div>
        
        {/* Main Content - Circle */}
        <div className="main-content">
          {renderDisplay()}
        </div>
      </div>
      
      {/* Right Panel - Global Config */}
      <div className="right-panel">
        <ConfigPanel isOpen={true} onClose={() => {}} />
      </div>
    </div>
  )
}