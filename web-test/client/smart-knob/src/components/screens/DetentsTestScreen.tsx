import React, { useState, useEffect } from 'react'
import { useEventsSubscription, type AngleChangeEvent, type DetentReachedEvent, type EndStopReachedEvent } from '../../hooks/api'
import { CircularDisplay, AngleIndicator, AngleDisplay } from '../shared/CircularDisplay'
import { useDetentsTestConfig } from './useDetentsTestConfig'
import './DetentsTestScreen.css'

export const DetentsTestScreen = () => {
  const { configId, config } = useDetentsTestConfig()
  
  const [currentAngle, setCurrentAngle] = useState(0)
  const [globalAngle, setGlobalAngle] = useState(0)
  const [lastDetentReached, setLastDetentReached] = useState<number | null>(null)
  const [activeDetent, setActiveDetent] = useState<number | null>(null)

  // Subscribe to events for real-time updates
  const { data: eventsData } = useEventsSubscription()

  type IdentifyableEvent = AngleChangeEvent | DetentReachedEvent | EndStopReachedEvent

  useEffect(() => {
    if (eventsData) {
      // Only process events that match our config ID
      const eventConfigId = (eventsData.event as IdentifyableEvent)?.configId
      if (eventConfigId !== configId) {
        console.log(`🚫 Ignoring event with configId: ${eventConfigId} (expected: ${configId})`)
        return
      }

      console.log(`✅ Processing event with matching configId: ${configId}`)
      
      switch (eventsData.event.__typename) {
        case 'AngleChangeEvent':
          setCurrentAngle(eventsData.event.angle)
          setGlobalAngle(eventsData.event.globalAngle)
          break
        case 'DetentReachedEvent':
          setCurrentAngle(eventsData.event.angle)
          setGlobalAngle(eventsData.event.globalAngle)
          setLastDetentReached(eventsData.event.itemIndex)
          setActiveDetent(eventsData.event.itemIndex)
          // Clear active detent after 200ms
          setTimeout(() => setActiveDetent(null), 200)
          break
        case 'EndStopReachedEvent':
          setCurrentAngle(eventsData.event.angle)
          setGlobalAngle(eventsData.event.globalAngle)
          break
      }
    }
  }, [eventsData, configId])


  const calculateDetentAngle = (detentIndex: number): number => {
    return (detentIndex * 360) / config.detentCount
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
    
    for (let i = 0; i < config.detentCount; i++) {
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
    
    if (config.firstEndStop !== null) {
      notches.push(
        <EndStopNotch
          key="endstop-1"
          angle={config.firstEndStop}
          currentAngle={currentAngle}
          isFirst={true}
        />
      )
    }
    
    if (config.secondEndStop !== null) {
      notches.push(
        <EndStopNotch
          key="endstop-2"
          angle={config.secondEndStop}
          currentAngle={currentAngle}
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
      <AngleIndicator angle={currentAngle} />
      
      {/* Angle Display */}
      <AngleDisplay 
        currentAngle={currentAngle}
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
  // Rotate by 90° so 0° is at the bottom
  const angleRad = ((angle + 90) * Math.PI) / 180
  
  const outerX = centerX + radius * Math.sin(angleRad)
  const outerY = centerY - radius * Math.cos(angleRad)
  const innerX = centerX + (radius - 8) * Math.sin(angleRad)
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
  // Rotate by 90° so 0° is at the bottom
  const angleRad = ((angle + 90) * Math.PI) / 180
  
  const outerX = centerX + radius * Math.sin(angleRad)
  const outerY = centerY - radius * Math.cos(angleRad)
  const innerX = centerX + (radius - 12) * Math.sin(angleRad)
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

