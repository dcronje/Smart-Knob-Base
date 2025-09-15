import React, { useState, useEffect } from 'react'
import { useEventsSubscription, useGetHapticsConfigQuery, type AngleChangeEvent, type DetentReachedEvent, type EndStopReachedEvent } from '../../hooks/api'
import { CircularDisplay, AngleIndicator, AngleDisplay } from '../shared/CircularDisplay'
import './DetentsTestScreen.css'

export const DetentsTestScreen = () => {
  const [angle, setAngle] = useState(0)
  const [lastDetentReached, setLastDetentReached] = useState<number | null>(null)
  const [activeDetent, setActiveDetent] = useState<number | null>(null)
  const [anglePastItem, setAnglePastItem] = useState(0)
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
          // Don't reset anglePastItem on angle change events to prevent flickering
          // The end stop state will be maintained until we get a detent reached event
          // or explicitly get an end stop event with anglePastItem = 0
          break
        case 'DetentReachedEvent':
          setAngle(eventsData.event.angle)
          setLastDetentReached(eventsData.event.itemIndex)
          setActiveDetent(eventsData.event.itemIndex)
          setAnglePastItem(0) // Reset when not at end stop
          // Clear active detent after 200ms
          setTimeout(() => setActiveDetent(null), 200)
          break
        case 'EndStopReachedEvent':
          setAngle(eventsData.event.angle)
          setAnglePastItem(eventsData.event.anglePastItem)
          // If anglePastItem is 0, we're no longer past an end stop
          if (eventsData.event.anglePastItem === 0) {
            setAnglePastItem(0)
          }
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
    const hasSecondEndStop = currentConfig?.currentHapticsConfig?.secondEndStop !== null
    
    if (currentConfig?.currentHapticsConfig?.firstEndStop !== null) {
      notches.push(
        <EndStopNotch
          key="endstop-1"
          angle={currentConfig?.currentHapticsConfig?.firstEndStop || 0}
          currentAngle={angle}
          isFirst={true}
          anglePastItem={anglePastItem}
          hasSecondEndStop={hasSecondEndStop}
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
          anglePastItem={anglePastItem}
          hasSecondEndStop={hasSecondEndStop}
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
  anglePastItem?: number
  hasSecondEndStop?: boolean
}

const EndStopNotch: React.FC<EndStopNotchProps> = ({ angle, currentAngle, isFirst, anglePastItem = 0, hasSecondEndStop = true }) => {
  const centerX = 100
  const centerY = 100
  const radius = 90
  
  // Check if we're past THIS specific end stop
  let isPastThisEndStop = false
  
  if (hasSecondEndStop) {
    // Two end stops: use first/second logic
    isPastThisEndStop = isFirst ? (currentAngle < angle) : (currentAngle > angle)
  } else {
    // Single end stop: check if we're past it in either direction
    // Calculate the shortest angular distance
    let angularDistance = currentAngle - angle
    // Normalize to [-180, 180]
    while (angularDistance > 180) angularDistance -= 360
    while (angularDistance < -180) angularDistance += 360
    
    // We're past the end stop if we're more than a small threshold away
    const threshold = 5 // degrees
    isPastThisEndStop = Math.abs(angularDistance) > threshold
  }
  
  // Only show arc if we're past THIS specific end stop AND anglePastItem > 0
  const shouldShowArc = isPastThisEndStop && anglePastItem > 0
  
  // Calculate the end angle for the arc (where we currently are)
  const endAngle = shouldShowArc ? currentAngle : angle
  
  // Convert angles to radians, adjusting for our coordinate system
  // Rotate by 180° so 0° is at the bottom, and invert direction
  const startAngleRad = ((-angle + 180) * Math.PI) / 180
  const endAngleRad = ((-endAngle + 180) * Math.PI) / 180
  
  // Calculate start and end points on the circle
  const startX = centerX - radius * Math.sin(startAngleRad)
  const startY = centerY - radius * Math.cos(startAngleRad)
  const endX = centerX - radius * Math.sin(endAngleRad)
  const endY = centerY - radius * Math.cos(endAngleRad)
  
  // Calculate inner points (for the notch)
  const innerStartX = centerX - (radius - 12) * Math.sin(startAngleRad)
  const innerStartY = centerY - (radius - 12) * Math.cos(startAngleRad)
  const innerEndX = centerX - (radius - 12) * Math.sin(endAngleRad)
  const innerEndY = centerY - (radius - 12) * Math.cos(endAngleRad)
  
  if (shouldShowArc) {
    // Draw an arc from the end stop to the current angle
    const largeArcFlag = Math.abs(endAngle - angle) > 180 ? 1 : 0
    const sweepFlag = endAngle > angle ? 1 : 0
    
    // Create the arc path
    const arcPath = `M ${startX} ${startY} A ${radius} ${radius} 0 ${largeArcFlag} ${sweepFlag} ${endX} ${endY}`
    const innerArcPath = `M ${innerStartX} ${innerStartY} A ${radius - 12} ${radius - 12} 0 ${largeArcFlag} ${sweepFlag} ${innerEndX} ${innerEndY}`
    
    return (
      <g>
        {/* Solid arc path */}
        <path
          d={`${arcPath} L ${innerEndX} ${innerEndY} ${innerArcPath} L ${startX} ${startY} Z`}
          fill="#ff8800"
          stroke="#ff8800"
          strokeWidth="2"
          className="end-stop-arc"
        />
      </g>
    )
  } else {
    // Normal end stop notch (not past the end stop)
    return (
      <line
        x1={innerStartX}
        y1={innerStartY}
        x2={startX}
        y2={startY}
        stroke="#ffaa00"
        strokeWidth="4"
        strokeDasharray="4 4"
        className="end-stop-notch"
      />
    )
  }
}

