import React, { useState, useEffect, useRef } from 'react'
import { useGetDeviceStatusQuery, useGetTemperatureConfigQuery, useEventsSubscription, type TemperatureChangeEvent } from '../../hooks/api'
import './TemperatureDisplay.css'

interface TemperatureDisplayProps {
  deviceId?: string
}

export const TemperatureDisplay: React.FC<TemperatureDisplayProps> = ({ deviceId = "default" }) => {
  const [currentTemperature, setCurrentTemperature] = useState<number>(0)
  const [temperatureWarning, setTemperatureWarning] = useState<boolean>(false)
  const [temperatureCritical, setTemperatureCritical] = useState<boolean>(false)
  const [isFlashing, setIsFlashing] = useState<boolean>(false)
  
  // Prefer subscription updates; when we get one, suppress device status overwrites briefly
  const lastUpdatedFromEventRef = useRef<boolean>(false)
  const eventSupressionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  
  const { data: deviceStatus } = useGetDeviceStatusQuery({
    variables: { deviceId }
  });
  
  const { data: temperatureConfig } = useGetTemperatureConfigQuery({
    variables: { deviceId }
  });

  // Subscribe to temperature change events for real-time updates
  const { data: eventsData } = useEventsSubscription()

  // Update temperature from device status (fallback/initial). Avoid overriding recent event updates.
  useEffect(() => {
    if (!deviceStatus?.smartKnobStatus) return
    if (lastUpdatedFromEventRef.current) return

    const temp = deviceStatus.smartKnobStatus.temperature
    setCurrentTemperature(temp)
    
    if (temperatureConfig?.currentTemperatureConfig) {
      const config = temperatureConfig.currentTemperatureConfig
      setTemperatureWarning(temp >= config.warningTemp)
      setTemperatureCritical(temp >= config.criticalTemp)
    }
  }, [deviceStatus, temperatureConfig])

  // Handle temperature change events for real-time updates
  useEffect(() => {
    if (eventsData?.event && eventsData.event.__typename === 'TemperatureChangeEvent') {
      const event = eventsData.event as TemperatureChangeEvent
      
      console.log(`🌡️ [FRONTEND] Temperature event received: deviceId=${event.deviceId}, component deviceId=${deviceId}, temp=${event.temperature}°C`)
      
      if (event.deviceId === deviceId) {
        const newTemp = event.temperature
        console.log(`🌡️ [FRONTEND] Updating temperature display: ${newTemp}°C`)
        setCurrentTemperature(newTemp)
        
        if (temperatureConfig?.currentTemperatureConfig) {
          const config = temperatureConfig.currentTemperatureConfig
          setTemperatureWarning(newTemp >= config.warningTemp)
          setTemperatureCritical(newTemp >= config.criticalTemp)
        }

        // Mark that we updated from an event; allow deviceStatus to overwrite again after a short window
        lastUpdatedFromEventRef.current = true
        if (eventSupressionTimerRef.current) clearTimeout(eventSupressionTimerRef.current)
        eventSupressionTimerRef.current = setTimeout(() => {
          lastUpdatedFromEventRef.current = false
        }, 1500)
      } else {
        console.log(`🌡️ [FRONTEND] Temperature event ignored: deviceId mismatch (event: ${event.deviceId}, component: ${deviceId})`)
      }
    }
  }, [eventsData, deviceId, temperatureConfig])

  // Handle flashing animation for warnings
  useEffect(() => {
    if (temperatureWarning || temperatureCritical) {
      const interval = setInterval(() => {
        setIsFlashing(prev => !prev)
      }, 1000)
      
      return () => clearInterval(interval)
    } else {
      setIsFlashing(false)
    }
  }, [temperatureWarning, temperatureCritical])

  const getIconColor = () => {
    if (temperatureCritical) return 'var(--color-error)'
    if (temperatureWarning) return 'var(--color-primary)'
    return 'var(--color-text-tertiary)'
  }

  return (
    <div className="temperature-display">
      <div className="cyberpunk-box cyberpunk-box-black">
        <div className="cyberpunk-box-inner">
          <div className="temperature-info">
            <span className="temperature-value">{currentTemperature.toFixed(1)}°C</span>
          </div>
        </div>
      </div>
      
      {(temperatureWarning || temperatureCritical) && (
        <div 
          className={`temperature-icon ${isFlashing ? 'flashing' : ''}`}
          style={{ 
            color: getIconColor(),
            borderColor: getIconColor()
          }}
        >
          {/* Hot Surface Icon - ISO 7010 Standard */}
          <svg 
            width="16" 
            height="16" 
            viewBox="0 0 24 24" 
            fill="currentColor"
            className="hot-surface-icon"
          >
            {/* Warning triangle outline */}
            <path d="M12 2L22 20H2L12 2Z" fill="none" stroke="currentColor" strokeWidth="1.5"/>
            {/* ISO 7010 hot surface symbol - stylized flames */}
            <path d="M9 14c1.5-2-0.5-2.5 0-4" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
            <path d="M12 14c1.5-2-0.5-2.5 0-4" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
            <path d="M15 14c1.5-2-0.5-2.5 0-4" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
            {/* Hot surface line */}
            <path d="M7 17h10" stroke="currentColor" strokeWidth="1.5" fill="none"/>
          </svg>
        </div>
      )}
    </div>
  )
}
