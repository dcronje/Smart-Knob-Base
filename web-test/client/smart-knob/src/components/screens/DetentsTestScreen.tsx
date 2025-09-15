import React, { useState, useEffect } from 'react'
import { useEventsSubscription, useGetHapticsConfigQuery, type AngleChangeEvent } from '../../hooks/api'
import { CircularDisplay, AngleIndicator, AngleDisplay } from '../shared/CircularDisplay'
import './DetentsTestScreen.css'

export const DetentsTestScreen = () => {
  const [angle, setAngle] = useState(0)
  const [globalAngle, setGlobalAngle] = useState(0)
  const [lastDetentReached, setLastDetentReached] = useState<number | null>(null)
  const [activeDetent, setActiveDetent] = useState<number | null>(null)
  const [anglePastItem, setAnglePastItem] = useState(0)
  const { data: currentConfig } = useGetHapticsConfigQuery({
    variables: { deviceId: "default-device" }
  });
  

  // Subscribe to events for real-time updates
  const { data: eventsData } = useEventsSubscription()

  type IdentifyableEvent = AngleChangeEvent

  useEffect(() => {
    if (eventsData) {
      // Only process events that match our config ID
      const eventConfigId = (eventsData.event as IdentifyableEvent)?.configId
      if (eventConfigId !== currentConfig?.currentHapticsConfig?.configId) {
        console.log(`🚫 Ignoring event with configId: ${eventConfigId} (expected: ${currentConfig?.currentHapticsConfig?.configId})`)
        return
      }

      console.log(`✅ Processing event with matching configId: ${currentConfig?.currentHapticsConfig?.configId}`)
      
      // Handle enhanced AngleChangeEvent with all haptic data
      const event = eventsData.event as AngleChangeEvent
      
      // Always update the current angle and global angle
      setAngle(event.angle)
      setGlobalAngle(event.globalAngle)
      
      // Calculate end stop state locally in React
      if (currentConfig?.currentHapticsConfig) {
        const hapticsConfig = currentConfig.currentHapticsConfig
        const firstEndStop = hapticsConfig.firstEndStop
        const secondEndStop = hapticsConfig.secondEndStop
        
        // Calculate if we're out of bounds
        let isOutOfBounds = false
        let anglePastItem = 0
        
        if (firstEndStop !== null && secondEndStop !== null) {
          // Two end stops
          if (event.globalAngle < firstEndStop) {
            // Past first end stop (counter-clockwise)
            isOutOfBounds = true
            anglePastItem = firstEndStop - event.globalAngle
          } else if (event.globalAngle > secondEndStop) {
            // Past second end stop (clockwise)
            isOutOfBounds = true
            anglePastItem = event.globalAngle - secondEndStop
          }
        } else if (firstEndStop !== null) {
          // Single end stop - check if we're past it in either direction
          const angularDistance = event.globalAngle - firstEndStop
          const normalizedDistance = ((angularDistance + 180) % 360) - 180 // Normalize to [-180, 180]
          
          if (Math.abs(normalizedDistance) > 5) { // 5 degree threshold
            isOutOfBounds = true
            anglePastItem = Math.abs(normalizedDistance)
            console.log(`🛑 [React] Single end stop out of bounds: global=${event.globalAngle}°, endStop=${firstEndStop}°, distance=${normalizedDistance.toFixed(1)}°, anglePastItem=${anglePastItem}`)
          }
        }
        
        // Update end stop state
        if (isOutOfBounds) {
          console.log(`🛑 [React] Out of bounds: global=${event.globalAngle}°, anglePastItem=${anglePastItem}°`)
          setAnglePastItem(anglePastItem)
        } else {
          console.log(`✅ [React] Within bounds: global=${event.globalAngle}°, setting anglePastItem to 0`)
          setAnglePastItem(0)
        }
        
        // Calculate detent/snap point reached locally
        const detentCount = hapticsConfig.detentCount || 0
        if (detentCount > 0) {
          let detentSpacing: number
          let detentStartAngle: number
          let currentAngleForDetents: number
          
          if (firstEndStop !== null && secondEndStop !== null) {
            // Detents between end stops
            detentSpacing = (secondEndStop - firstEndStop) / (detentCount - 1)
            detentStartAngle = firstEndStop
            currentAngleForDetents = event.globalAngle
          } else {
            // Detents around full circle
            detentSpacing = 360 / detentCount
            detentStartAngle = 0
            currentAngleForDetents = event.angle
          }
          
          // Calculate which detent we're closest to
          const relativeAngle = currentAngleForDetents - detentStartAngle
          const closestDetent = Math.round(relativeAngle / detentSpacing)
          const detentCenter = detentStartAngle + (closestDetent * detentSpacing)
          const distanceFromCenter = Math.abs(currentAngleForDetents - detentCenter)
          
          // If we're within 2 degrees of a detent center, consider it reached
          if (distanceFromCenter < 2 && !isOutOfBounds) {
            if (closestDetent !== lastDetentReached) {
              console.log(`🎯 [React] Detent reached: ${closestDetent} at ${detentCenter}° (relative=${relativeAngle}°, spacing=${detentSpacing}°)`)
              setLastDetentReached(closestDetent)
              setActiveDetent(closestDetent)
              // Clear active detent after 200ms
              setTimeout(() => setActiveDetent(null), 200)
            }
          }
        }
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
    const firstEndStop = currentConfig?.currentHapticsConfig?.firstEndStop
    const secondEndStop = currentConfig?.currentHapticsConfig?.secondEndStop
    
    // Calculate which end stop is being exceeded and by how much
    let firstEndStopPastItem = 0
    let secondEndStopPastItem = 0
    
    // Determine which end stop we've exceeded based on current global angle
    if (firstEndStop !== null && secondEndStop !== null) {
      // Two end stops case
      if (globalAngle < firstEndStop) {
        firstEndStopPastItem = firstEndStop - globalAngle
      } else if (globalAngle > secondEndStop) {
        secondEndStopPastItem = globalAngle - secondEndStop
      }
    } else if (firstEndStop !== null) {
      // Single end stop case - treat like two end stops
      // First end stop at actual value, second end stop at actual value + 360
      const virtualSecondEndStop = firstEndStop + 360
      
      if (globalAngle < firstEndStop) {
        firstEndStopPastItem = firstEndStop - globalAngle
      } else if (globalAngle > virtualSecondEndStop) {
        secondEndStopPastItem = globalAngle - virtualSecondEndStop
      }
    }
    
    if (firstEndStop !== null) {
      notches.push(
        <EndStopNotch
          key="endstop-1"
          angle={firstEndStop}
          currentAngle={angle}
          globalAngle={globalAngle}
          isFirst={true}
          anglePastItem={firstEndStopPastItem}
          hasSecondEndStop={hasSecondEndStop}
        />
      )
    }
    
    if (secondEndStop !== null) {
      notches.push(
        <EndStopNotch
          key="endstop-2"
          angle={secondEndStop}
          currentAngle={angle}
          globalAngle={globalAngle}
          isFirst={false}
          anglePastItem={secondEndStopPastItem}
          hasSecondEndStop={hasSecondEndStop}
        />
      )
    } else if (firstEndStop !== null) {
      // For single end stop, render a second EndStopNotch for the virtual second end stop
      const virtualSecondEndStop = firstEndStop + 360
      notches.push(
        <EndStopNotch
          key="endstop-virtual-2"
          angle={virtualSecondEndStop}
          currentAngle={angle}
          globalAngle={globalAngle}
          isFirst={false}
          anglePastItem={secondEndStopPastItem}
          hasSecondEndStop={false}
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
  globalAngle: number
  isFirst: boolean
  anglePastItem?: number
  hasSecondEndStop?: boolean
}

const EndStopNotch: React.FC<EndStopNotchProps> = ({ angle, currentAngle, globalAngle, isFirst, anglePastItem = 0, hasSecondEndStop = true }) => {
  console.log(`🔧 [EndStopNotch] Component called with anglePastItem=${anglePastItem}, isFirst=${isFirst}, angle=${angle}°`)
  
  const centerX = 100
  const centerY = 100
  const radius = 90
  
  // Convert end stop angle to radians
  const angleRad = ((-angle + 180) * Math.PI) / 180
  
  // Calculate end stop notch points
  const outerX = centerX - radius * Math.sin(angleRad)
  const outerY = centerY - radius * Math.cos(angleRad)
  const innerX = centerX - (radius - 12) * Math.sin(angleRad)
  const innerY = centerY - (radius - 12) * Math.cos(angleRad)
  
  // Check if we should show arc (only when truly out of bounds)
  const shouldShowArc = anglePastItem > 0
  
  // Debug logging
  if (anglePastItem > 0) {
    console.log(`🔍 [EndStopNotch] Drawing arc: anglePastItem=${anglePastItem}, endStop=${angle}°, current=${currentAngle}°, global=${globalAngle}°`)
    console.log(`🔍 [EndStopNotch] Arc direction: endStop=${angle}°, current=${currentAngle}°, diff=${currentAngle - angle}°`)
  }
  
  if (shouldShowArc) {
    // Convert current angle to radians for arc end
    const currentAngleRad = ((-currentAngle + 180) * Math.PI) / 180
    
    // Calculate arc end point
    const arcEndX = centerX - radius * Math.sin(currentAngleRad)
    const arcEndY = centerY - radius * Math.cos(currentAngleRad)
    
    // Draw simple thick arc from THIS end stop to current angle
    // For virtual end stops (angle > 360), we need to handle the wrap-around
    let effectiveEndStopAngle = angle
    let effectiveCurrentAngle = currentAngle
    
    if (angle > 360) {
      // This is a virtual second end stop, normalize it
      effectiveEndStopAngle = angle - 360
      effectiveCurrentAngle = currentAngle
    }
    
    const largeArcFlag = Math.abs(effectiveCurrentAngle - effectiveEndStopAngle) > 180 ? 1 : 0
    const sweepFlag = effectiveCurrentAngle > effectiveEndStopAngle ? 1 : 0
    
    const arcPath = `M ${outerX} ${outerY} A ${radius} ${radius} 0 ${largeArcFlag} ${sweepFlag} ${arcEndX} ${arcEndY}`
    
    return (
      <path
        d={arcPath}
        stroke="#ff8800"
        strokeWidth="8"
        fill="none"
        className="end-stop-arc"
      />
    )
  } else {
    // Normal end stop notch - just a simple line at the end stop position
    return (
      <line
        x1={innerX}
        y1={innerY}
        x2={outerX}
        y2={outerY}
        stroke="#ffaa00"
        strokeWidth="4"
        strokeDasharray="4 4"
        className="end-stop-notch"
      />
    )
  }
}

