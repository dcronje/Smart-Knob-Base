import { useEffect, useState } from 'react'
import { useEventsSubscription } from '../hooks/api'
import { DetentsTestScreen } from './screens/DetentsTestScreen'
import { DetentsTestConfigPanel } from './screens/DetentsTestConfigPanel'
import { useDetentsTestConfig } from './screens/useDetentsTestConfig'
import { ConfigPanel } from './ConfigPanel'
import './MainLayout.css'

type DisplayType = 'default' | 'detents-test'

export const MainLayout = () => {
  const [displayType, setDisplayType] = useState<DisplayType>('default')
  const [state, setState] = useState<any>({
    angle: 0,
    globalAngle: 0,
    temperature: 0,
  })

  // Always call the hook to avoid conditional hook calls
  const detentsTestConfig = useDetentsTestConfig()
  
  // Subscribe to events for real-time angle updates
  const { data: eventsData } = useEventsSubscription()
  
  useEffect(() => {
    if (eventsData) {
      switch (eventsData.event.__typename) {
        case 'AngleChangeEvent':
          setState({
            angle: eventsData.event.angle,
            globalAngle: eventsData.event.globalAngle,
          })
          break
        case 'DetentReachedEvent':
          setState({
            angle: eventsData.event.angle,
            globalAngle: eventsData.event.globalAngle,
          })
          break
        case 'SnapPointReachedEvent':
          setState({
            angle: eventsData.event.angle,
            globalAngle: eventsData.event.globalAngle,
          })
          break
        case 'EndStopReachedEvent':
          setState({
            angle: eventsData.event.angle,
            globalAngle: eventsData.event.globalAngle,
          })
          break
      }
    }
  }, [eventsData])
  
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
                stroke="#333"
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
            onConfigChange={detentsTestConfig.handleConfigChange}
            onRetry={detentsTestConfig.retrySendConfig}
          />
        )}
      </div>
      
      {/* Center Panel - Header + Main Content */}
      <div className="center-panel">
        {/* Header Space for warnings/messages */}
        <div className="center-header">
          {/* Future: warnings, messages, status */}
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