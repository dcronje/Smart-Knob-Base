import React, { useState, useEffect } from 'react'
import { useEventsSubscription, useGetHapticsConfigQuery, type AngleChangeEvent, type DetentReachedEvent, type EndStopReachedEvent } from '../../hooks/api'
import { CircularDisplay, AngleIndicator, AngleDisplay } from '../shared/CircularDisplay'
import './DetentsTestScreen.css'

export const DetentsTestScreen = () => {
  const [angle, setAngle] = useState(0)
  const [lastDetentReached, setLastDetentReached] = useState<number | null>(null)
  const [activeDetent, setActiveDetent] = useState<number | null>(null)
  const { data: currentConfig } = useGetHapticsConfigQuery({
    variables: { deviceId: "default-device" }
  });
  

  // Subscribe to events for real-time updates
  const { data: eventsData } = useEventsSubscription()

  type IdentifyableEvent = AngleChangeEvent | DetentReachedEvent | EndStopReachedEvent

  useEffect(() => {
    if (eventsData) {
      // Only process events that match our config ID
      const eventConfigId = (eventsData.event as IdentifyableEvent)?.configId
      if (eventConfigId !== currentConfig?.currentHapticsConfig?.configId) {
        console.log(`🚫 Ignoring event with configId: ${eventConfigId} (expected: ${currentConfig?.currentHapticsConfig?.configId})`)
        return
      }

      console.log(`✅ Processing event with matching configId: ${currentConfig?.currentHapticsConfig?.configId}`)
      
      switch (eventsData.event.__typename) {
        case 'AngleChangeEvent':
          setAngle(eventsData.event.angle)
          break
        case 'DetentReachedEvent':
          setAngle(eventsData.event.angle)
          setLastDetentReached(eventsData.event.itemIndex)
          setActiveDetent(eventsData.event.itemIndex)
          // Clear active detent after 200ms
          setTimeout(() => setActiveDetent(null), 200)
          break
        case 'EndStopReachedEvent':
          setAngle(eventsData.event.angle)
          break
      }
    }
  }, [eventsData])


  const calculateDetentAngle = (detentIndex: number): number => {
    const config = currentConfig?.currentHapticsConfig
    if (!config || !config.firstEndStop || !config.secondEndStop) {
      // Fallback to full circle if no end stops
      return (detentIndex * 360) / (config?.detentCount || 0)
    }
    
    const firstEndStop = config.firstEndStop
    const secondEndStop = config.secondEndStop
    const detentCount = config.detentCount || 0
    
    // Calculate the angle range between end stops
    let angleRange = secondEndStop - firstEndStop
    if (angleRange < 0) {
      angleRange += 360 // Handle wraparound (e.g., 330° to 30°)
    }
    
    // Distribute detents evenly within the range
    const angleStep = angleRange / (detentCount - 1)
    return firstEndStop + (detentIndex * angleStep)
  }

  const calculateEndStopAngle = (endStop: number): number => {
    return endStop
  }

  const isPastEndStop = (endStop: number, currentAngle: number): boolean => {
    const tolerance = 5 // degrees
    return Math.abs(currentAngle - endStop) < tolerance
  }

  const renderDetentNotches = () => {
    const notches = []
    
    for (let i = 0; i < (currentConfig?.currentHapticsConfig?.detentCount || 0); i++) {
      const detentAngle = calculateDetentAngle(i)
      const isActive = activeDetent === i
      const isLastReached = lastDetentReached === i
      
      notches.push(
        <DetentNotch
          key={`detent-${i}`}
          angle={detentAngle}
          isActive={isActive}
          isLastReached={isLastReached}
        />
      )
    }
    
    return notches
  }

  const renderEndStopNotches = () => {
    const notches = []
    
    if (currentConfig?.currentHapticsConfig?.firstEndStop !== null) {
      notches.push(
        <EndStopNotch
          key="endstop-1"
          angle={currentConfig?.currentHapticsConfig?.firstEndStop || 0}
          currentAngle={angle}
          isFirst={true}
        />
      )
    }
    
    if (currentConfig?.currentHapticsConfig?.secondEndStop !== null) {
      notches.push(
        <EndStopNotch
          key="endstop-2"
          angle={currentConfig?.currentHapticsConfig?.secondEndStop || 0}
          currentAngle={angle}
          isFirst={false}
        />
      )
    }
    
    return notches
  }

  return (
    <CircularDisplay>
      {/* Detent notches */}
      {renderDetentNotches()}
      
      {/* End stop notches */}
      {renderEndStopNotches()}
      
      {/* Current angle indicator */}
      <AngleIndicator angle={angle} />
      
      {/* Angle Display */}
      <AngleDisplay 
        currentAngle={angle}
        subtitle={`DETENT: ${lastDetentReached !== null ? lastDetentReached : '--'}`}
      />
    </CircularDisplay>
  )
}

// Sub-components
interface DetentNotchProps {
  angle: number
  isActive: boolean
  isLastReached: boolean
}

const DetentNotch: React.FC<DetentNotchProps> = ({ angle, isActive, isLastReached }) => {
  const centerX = 100
  const centerY = 100
  const radius = 90
  // Rotate by 180° so 0° is at the bottom, and invert direction
  const angleRad = ((-angle + 180) * Math.PI) / 180
  
  const outerX = centerX - radius * Math.sin(angleRad)
  const outerY = centerY - radius * Math.cos(angleRad)
  const innerX = centerX - (radius - 8) * Math.sin(angleRad)
  const innerY = centerY - (radius - 8) * Math.cos(angleRad)
  
  const strokeWidth = isActive ? 6 : 2
  const strokeColor = isActive ? '#00ff00' : '#888'
  
  return (
    <line
      x1={innerX}
      y1={innerY}
      x2={outerX}
      y2={outerY}
      stroke={strokeColor}
      strokeWidth={strokeWidth}
      className={isActive ? 'active-detent' : ''}
    />
  )
}

interface EndStopNotchProps {
  angle: number
  currentAngle: number
  isFirst: boolean
}

const EndStopNotch: React.FC<EndStopNotchProps> = ({ angle, currentAngle, isFirst }) => {
  const centerX = 100
  const centerY = 100
  const radius = 90
  // Rotate by 180° so 0° is at the bottom, and invert direction
  const angleRad = ((-angle + 180) * Math.PI) / 180
  
  const outerX = centerX - radius * Math.sin(angleRad)
  const outerY = centerY - radius * Math.cos(angleRad)
  const innerX = centerX - (radius - 12) * Math.sin(angleRad)
  const innerY = centerY - (radius - 12) * Math.cos(angleRad)
  
  // Check if we're past this end stop
  const isPast = Math.abs(currentAngle - angle) < 5
  
  return (
    <line
      x1={innerX}
      y1={innerY}
      x2={outerX}
      y2={outerY}
      stroke="#ffaa00"
      strokeWidth={isPast ? 8 : 4}
      strokeDasharray={isPast ? "0" : "4 4"}
      className="end-stop-notch"
    />
  )
}

