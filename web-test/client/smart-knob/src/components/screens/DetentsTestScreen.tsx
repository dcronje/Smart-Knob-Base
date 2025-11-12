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
        
        const revolutionsOffset = hapticsConfig.globalAngleRevolutionsOffset ?? 0
        
        if (firstEndStop !== null && secondEndStop !== null) {
          // Two end stops
          if (event.globalAngle < firstEndStop) {
            // Past first end stop (counter-clockwise)
            isOutOfBounds = true
            anglePastItem = firstEndStop - event.globalAngle
          } else {
            const effectiveSecondEndStop = secondEndStop + (revolutionsOffset * 360)
            if (event.globalAngle > effectiveSecondEndStop) {
            // Past second end stop (clockwise)
            isOutOfBounds = true
              anglePastItem = event.globalAngle - effectiveSecondEndStop
            }
          }
        } else if (firstEndStop !== null) {
          // Single end stop - treat as range between first end stop and
          // the mirrored stop one full revolution (plus offsets) away
          const upperBound = firstEndStop + 360 * (revolutionsOffset + 1)

          if (event.globalAngle < firstEndStop) {
            isOutOfBounds = true
            anglePastItem = firstEndStop - event.globalAngle
          } else if (event.globalAngle > upperBound) {
            isOutOfBounds = true
            anglePastItem = event.globalAngle - upperBound
          }
        }
        
        // Calculate detent/snap point reached locally
        const detentCount = hapticsConfig.detentCount || 0
        if (detentCount > 0) {
          let detentSpacing: number
          let detentStartAngle: number
          let currentAngleForDetents: number
          
          const hasFirstEndStop = firstEndStop !== null
          const hasSecondEndStop = secondEndStop !== null
          
          if (hasFirstEndStop) {
            const startAngle = firstEndStop!
            let endAngle: number
            
            if (hasSecondEndStop) {
              endAngle = secondEndStop!
              while (endAngle <= startAngle) endAngle += 360
              endAngle += revolutionsOffset * 360
            } else {
              endAngle = startAngle + (revolutionsOffset + 1) * 360
            }
            
            const range = Math.max(endAngle - startAngle, 0)
            detentSpacing = detentCount > 1 ? (range / (detentCount - 1)) : range
            detentStartAngle = startAngle
            currentAngleForDetents = event.globalAngle
          } else {
            // No end stops: detents evenly around full circle
            detentSpacing = detentCount > 0 ? (360 / detentCount) : 0
            detentStartAngle = 0
            currentAngleForDetents = event.angle
          }
          
          // Calculate which detent we're closest to
          const relativeAngle = currentAngleForDetents - detentStartAngle
          const spacingForCalc = detentSpacing || 360
          const rawDetentIndex = detentSpacing > 0 ? Math.round(relativeAngle / detentSpacing) : 0
          const closestDetent = Math.min(Math.max(rawDetentIndex, 0), detentCount - 1)
          const detentCenter = detentStartAngle + (closestDetent * spacingForCalc)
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
    const detentCount = config?.detentCount || 0
    if (!config || detentCount === 0) {
      return 0
    }
    
    const firstEndStop = config.firstEndStop
    const secondEndStop = config.secondEndStop
    const revolutionsOffset = config.globalAngleRevolutionsOffset ?? 0
    
    if (firstEndStop != null) {
      const startAngle = firstEndStop
      let endAngle: number
      
      if (secondEndStop != null) {
        endAngle = secondEndStop
        while (endAngle <= startAngle) endAngle += 360
        endAngle += revolutionsOffset * 360
      } else {
        endAngle = startAngle + (revolutionsOffset + 1) * 360
      }
      
      if (detentCount === 1) return startAngle
      const range = Math.max(endAngle - startAngle, 0)
      const angleStep = range / (detentCount - 1)
      return startAngle + (detentIndex * angleStep)
    }
    
    // No end stops configured: distribute evenly around full circle
    return (detentIndex * 360) / detentCount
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
    let virtualSecondEndStop: number | null = null
    let virtualSecondPastItem = 0
    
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
      // First end stop at actual value, mirrored stop one full revolution (+ offsets) away
      virtualSecondEndStop = firstEndStop + 360 * (revolutionsOffset + 1)
      
      if (globalAngle < firstEndStop) {
        firstEndStopPastItem = firstEndStop - globalAngle
      } else if (globalAngle > virtualSecondEndStop) {
        virtualSecondPastItem = globalAngle - virtualSecondEndStop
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
      const fallBackVirtual = virtualSecondEndStop ?? (firstEndStop + 360 * (revolutionsOffset + 1))
      notches.push(
        <EndStopNotch
          key="endstop-virtual-2"
          angle={fallBackVirtual}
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
        subtitle={currentConfig?.currentHapticsConfig?.detentCount === 0 
          ? 'DETENTS DISABLED' 
          : `DETENT: ${lastDetentReached !== null ? lastDetentReached : '--'}`}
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
  const strokeColor = isActive ? 'var(--color-primary)' : 'var(--color-text-muted)'
  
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
        stroke="var(--color-primary)"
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
        stroke="var(--color-primary)"
        strokeWidth="4"
        strokeDasharray="4 4"
        className="end-stop-notch"
      />
    )
  }
}

