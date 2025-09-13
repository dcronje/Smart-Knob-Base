import { useEffect, useState } from 'react'
import { useEventsSubscription } from '../hooks/api'
import { SettingsIcon } from './SettingsIcon'
import { ConfigPanel } from './ConfigPanel'
import './MainLayout.css'

export const MainLayout = () => {
  const [isConfigOpen, setIsConfigOpen] = useState(false)
  const [state, setState] = useState<any>({
    angle: 0,
    globalAngle: 0,
    temperature: 0,
  })
  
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
  
  return (
    <div className="main-layout">
      {/* Main Content */}
      <div className="main-content">
        {/* Config Button */}
        <button 
          className="config-button"
          onClick={() => setIsConfigOpen(true)}
          title="Settings"
        >
          <SettingsIcon />
        </button>
        
        {/* Circular Display */}
        <div className="circular-display">
          <div className="circle-container">
            <svg className="circle-svg" viewBox="0 0 200 200">
              {/* Circle background */}
              <circle
                cx="100"
                cy="100"
                r="90"
                fill="none"
                stroke="#333"
                strokeWidth="2"
              />
              
              {/* Angle notch - calculated position on circle edge */}
              {(() => {
                const centerX = 100;
                const centerY = 100;
                const radius = 90;
                const angleRad = (state.angle * Math.PI) / 180;
                
                // Calculate outer and inner points of the notch
                const outerX = centerX + radius * Math.sin(angleRad);
                const outerY = centerY - radius * Math.cos(angleRad);
                const innerX = centerX + (radius - 15) * Math.sin(angleRad);
                const innerY = centerY - (radius - 15) * Math.cos(angleRad);
                
                return (
                  <line
                    x1={innerX}
                    y1={innerY}
                    x2={outerX}
                    y2={outerY}
                    stroke="#00ff00"
                    strokeWidth="4"
                  />
                );
              })()}
              
              {/* Center dot */}
              <circle
                cx="100"
                cy="100"
                r="4"
                fill="#00ff00"
              />
            </svg>
            
            {/* Angle Display */}
            <div className="angle-display">
              <div className="current-angle">{state.angle.toFixed(1)}°</div>
              <div className="global-angle">Global: {state.globalAngle.toFixed(1)}°</div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Config Panel */}
      <ConfigPanel 
        isOpen={isConfigOpen}
        onClose={() => setIsConfigOpen(false)}
      />
    </div>
  )
}