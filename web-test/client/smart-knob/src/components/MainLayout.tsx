import { useEffect, useState, useRef } from 'react'
import { useEventsSubscription } from '../hooks/api'
import { DetentsTestScreen } from './screens/DetentsTestScreen'
import { DetentsTestConfigPanel } from './screens/DetentsTestConfigPanel'
import { useDetentsTestConfig } from './screens/useDetentsTestConfig'
import { VolumeTestScreen } from './screens/VolumeTestScreen'
import { VolumeTestConfigPanel } from './screens/VolumeTestConfigPanel'
import { useVolumeTestConfig } from './screens/useVolumeTestConfig'
import { ConfigPanel } from './ConfigPanel'
import { TemperatureDisplay } from './shared/TemperatureDisplay'
import { SystemStatus } from './shared/SystemStatus'
import './MainLayout.css'

type DisplayType = 'default' | 'detents-test' | 'volume-test'

export const MainLayout = () => {
  const [displayType, setDisplayType] = useState<DisplayType>('default')
  const previousDisplayTypeRef = useRef<DisplayType | null>(null)
  const isInitialMount = useRef(true)

  // Always call the hooks to avoid conditional hook calls
  const detentsTestConfig = useDetentsTestConfig()
  const volumeTestConfig = useVolumeTestConfig()
  
  // Subscribe to events for real-time angle updates
  const { data: eventsData } = useEventsSubscription()
  
  // Send config to device when switching screens
  useEffect(() => {
    // Skip on initial mount
    if (isInitialMount.current) {
      isInitialMount.current = false
      previousDisplayTypeRef.current = displayType
      return
    }
    
    const previousDisplayType = previousDisplayTypeRef.current
    
    // Only send config if we're switching TO a test screen (not from one)
    // This ensures the device gets the correct config when switching screens
    if (displayType === 'detents-test' && previousDisplayType !== 'detents-test') {
      // Small delay to ensure hooks are ready
      const timer = setTimeout(() => {
        detentsTestConfig.sendConfig()
      }, 100)
      previousDisplayTypeRef.current = displayType
      return () => clearTimeout(timer)
    } else if (displayType === 'volume-test' && previousDisplayType !== 'volume-test') {
      // Small delay to ensure hooks are ready
      const timer = setTimeout(() => {
        volumeTestConfig.sendConfig()
      }, 100)
      previousDisplayTypeRef.current = displayType
      return () => clearTimeout(timer)
    }
    
    previousDisplayTypeRef.current = displayType
  }, [displayType, detentsTestConfig.sendConfig, volumeTestConfig.sendConfig])
  
  const renderDisplay = () => {
    switch (displayType) {
      case 'detents-test':
        return <DetentsTestScreen />
      case 'volume-test':
        return <VolumeTestScreen />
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
            <option value="volume-test">Volume Test</option>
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
        
        {displayType === 'volume-test' && (
          <VolumeTestConfigPanel
            config={volumeTestConfig.config}
            configId={volumeTestConfig.configId}
            configLoading={volumeTestConfig.configLoading}
            lastSendError={volumeTestConfig.lastSendError}
            lastSendSuccess={volumeTestConfig.lastSendSuccess}
            hasChanges={volumeTestConfig.hasChanges}
            onConfigChange={volumeTestConfig.handleConfigChange}
            onSendConfig={volumeTestConfig.sendConfig}
            onRetry={volumeTestConfig.retrySendConfig}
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