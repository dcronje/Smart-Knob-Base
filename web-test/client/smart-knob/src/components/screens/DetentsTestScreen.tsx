import React, { useState, useEffect } from 'react'
import { useEventsSubscription, useGetHapticsConfigQuery, type AngleChangeEvent } from '../../hooks/api'
import { CircularDisplay, AngleIndicator, AngleDisplay } from '../shared/CircularDisplay'
import './DetentsTestScreen.css'

export const DetentsTestScreen = () => {
  const [angle, setAngle] = useState(0)
  const [globalAngle, setGlobalAngle] = useState(0)
  const [lastDetentReached, setLastDetentReached] = useState<number | null>(null)
  const [activeDetent, setActiveDetent] = useState<number | null>(null)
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
      
      // Handle enhanced AngleChangeEvent with all haptic data
      const event = eventsData.event as AngleChangeEvent
      
      // Always update the current angle and global angle
      setAngle(event.angle)
      setGlobalAngle(event.globalAngle)
      
      // Calculate end stop state locally in React
      if (currentConfig?.currentHapticsConfig) {
        const hapticsConfig = currentConfig.currentHapticsConfig
        const firstEndStop = hapticsConfig.firstEndStop ?? null
        const secondEndStop = hapticsConfig.secondEndStop ?? null
        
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
          }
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
    if (!config || config.firstEndStop == null || config.secondEndStop == null) {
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

  const renderDetentNotches = () => {
    const notches = []
    
    for (let i = 0; i < (currentConfig?.currentHapticsConfig?.detentCount || 0); i++) {
      const detentAngle = calculateDetentAngle(i)
      const isActive = activeDetent === i
      
      notches.push(
        <DetentNotch
          key={`detent-${i}`}
          angle={detentAngle}
          isActive={isActive}
        />
      )
    }
    
    return notches
  }

  const renderEndStopNotches = () => {
    const notches = []
    const firstEndStop = currentConfig?.currentHapticsConfig?.firstEndStop ?? null
    const secondEndStop = currentConfig?.currentHapticsConfig?.secondEndStop ?? null
    const revolutionsOffset = currentConfig?.currentHapticsConfig?.globalAngleRevolutionsOffset ?? 0
    const effectiveSecondEndStop = secondEndStop !== null
      ? secondEndStop + (revolutionsOffset * 360)
      : null
    
    // Calculate which end stop is being exceeded and by how much
    let firstEndStopPastItem = 0
    let secondEndStopPastItem = 0
    
    // Determine which end stop we've exceeded based on current global angle
    if (firstEndStop !== null && secondEndStop !== null) {
      // Two end stops case
      if (globalAngle < firstEndStop) {
        firstEndStopPastItem = firstEndStop - globalAngle
      } else if (effectiveSecondEndStop !== null && globalAngle > effectiveSecondEndStop) {
        secondEndStopPastItem = globalAngle - effectiveSecondEndStop
      }
    } else if (firstEndStop !== null) {
      // Single end stop case - treat like two end stops
      // First end stop at actual value, second end stop at actual value + 360
      const virtualSecondEndStop = firstEndStop + 360
      
      if (globalAngle < firstEndStop) {
        firstEndStopPastItem = firstEndStop - globalAngle
      }
    }
    
    if (firstEndStop !== null) {
      notches.push(
        <EndStopNotch
          key="endstop-1"
          angle={firstEndStop}
          globalAngle={globalAngle}
          anglePastItem={firstEndStopPastItem}
          overshootDirection={firstEndStopPastItem > 0 ? -1 : undefined}
        />
      )
    }
    
    if (secondEndStop !== null) {
      notches.push(
        <EndStopNotch
          key="endstop-2"
          angle={secondEndStop}
          globalAngle={globalAngle}
          anglePastItem={secondEndStopPastItem}
          overshootDirection={secondEndStopPastItem > 0 ? 1 : undefined}
        />
      )
    } else if (firstEndStop !== null) {
      // For single end stop, render a second EndStopNotch for the virtual second end stop
      const virtualSecondEndStop = firstEndStop + 360
      const virtualSecondPastItem = globalAngle > virtualSecondEndStop ? (globalAngle - virtualSecondEndStop) : 0
      notches.push(
        <EndStopNotch
          key="endstop-virtual-2"
          angle={virtualSecondEndStop}
          globalAngle={globalAngle}
          anglePastItem={virtualSecondPastItem}
          overshootDirection={virtualSecondPastItem > 0 ? 1 : undefined}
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
}

const DetentNotch: React.FC<DetentNotchProps> = ({ angle, isActive }) => {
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
  globalAngle: number
  anglePastItem?: number
  hasSecondEndStop?: boolean
  overshootDirection?: -1 | 1
}

const EndStopNotch: React.FC<EndStopNotchProps> = ({ 
  angle, 
  globalAngle, 
  anglePastItem = 0,
  overshootDirection
}) => {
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
  
  if (shouldShowArc) {
    const normalizedGlobalAngle = ((globalAngle % 360) + 360) % 360
    const normalizedStartAngle = ((angle % 360) + 360) % 360
    const direction = overshootDirection ?? (
      ((normalizedGlobalAngle - normalizedStartAngle + 360) % 360) <= 180 ? 1 : -1
    )
    const clampedOvershoot = Math.min(anglePastItem, 360)
    const targetAngle = angle + (direction * clampedOvershoot)
    const normalizedTargetAngle = ((targetAngle % 360) + 360) % 360
    const targetAngleRad = ((-normalizedTargetAngle + 180) * Math.PI) / 180

    const arcEndX = centerX - radius * Math.sin(targetAngleRad)
    const arcEndY = centerY - radius * Math.cos(targetAngleRad)

    const largeArcFlag = clampedOvershoot > 180 ? 1 : 0
    const sweepFlag = direction > 0 ? 1 : 0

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

