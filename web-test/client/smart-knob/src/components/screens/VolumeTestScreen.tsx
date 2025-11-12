import React, { useState, useEffect } from 'react'
import { useEventsSubscription, useGetHapticsConfigQuery, type AngleChangeEvent } from '../../hooks/api'
import { CircularDisplay } from '../shared/CircularDisplay'
import './VolumeTestScreen.css'

export const VolumeTestScreen = () => {
  const [angle, setAngle] = useState(0)
  const [globalAngle, setGlobalAngle] = useState(0)
  const [percentage, setPercentage] = useState(0)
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
      
      // Calculate percentage based on global angle
      if (currentConfig?.currentHapticsConfig) {
        const hapticsConfig = currentConfig.currentHapticsConfig
        const startAngle = hapticsConfig.angle || 180
        const revolutionsOffset = hapticsConfig.globalAngleRevolutionsOffset ?? 0
        const firstEndStop = hapticsConfig.firstEndStop ?? startAngle
        
        // For single end stop mode: range is from firstEndStop to firstEndStop + (revolutionsOffset + 1) * 360
        // For dual end stop mode: use the actual secondEndStop (which already includes revolutions offset from firmware)
        let secondEndStop: number
        if (hapticsConfig.secondEndStop !== null && hapticsConfig.secondEndStop !== undefined) {
          secondEndStop = hapticsConfig.secondEndStop
        } else {
          // Single end stop mode: firmware creates barrier at firstEndStop + 360, then extends with revolutions offset
          secondEndStop = firstEndStop + (revolutionsOffset + 1) * 360
        }
        
        // Calculate the range
        const range = secondEndStop - firstEndStop
        
        // Calculate percentage: 0% at firstEndStop, 100% at secondEndStop
        // Clamp between 0 and 100
        let calculatedPercentage = ((event.globalAngle - firstEndStop) / range) * 100
        calculatedPercentage = Math.max(0, Math.min(100, calculatedPercentage))
        
        setPercentage(calculatedPercentage)
      }
    }
  }, [eventsData, currentConfig])

  // Render vertical fill based on percentage
  // Fill from bottom (0%) to top (100%) like a progress bar
  const renderVerticalFill = () => {
    const centerX = 100
    const centerY = 100
    const radius = 90
    
    // Calculate fill height as percentage of diameter
    const fillHeight = (percentage / 100) * (radius * 2)
    
    // Bottom of circle is at centerY + radius (190 in viewBox)
    // Top of circle is at centerY - radius (10 in viewBox)
    // We want to fill from bottom up
    const bottomY = centerY + radius
    const topY = bottomY - fillHeight
    
    return (
      <g>
        {/* Define clip paths for the circle and fill area */}
        <defs>
          <clipPath id="circleClip">
            <circle cx={centerX} cy={centerY} r={radius} />
          </clipPath>
          {/* Clip path for the filled area (for white text) */}
          <clipPath id="fillClip">
            <circle cx={centerX} cy={centerY} r={radius} />
            <rect
              x={centerX - radius}
              y={0}
              width={radius * 2}
              height={topY}
            />
          </clipPath>
        </defs>
        
        {/* Fill rectangle from bottom to top, clipped to circle */}
        <rect
          x={centerX - radius}
          y={topY}
          width={radius * 2}
          height={fillHeight}
          fill="var(--color-primary)"
          clipPath="url(#circleClip)"
          className="volume-fill"
        />
      </g>
    )
  }

  // Render percentage text with gradient effect
  // White inside fill, orange outside fill
  const renderPercentageText = () => {
    const centerX = 100
    const centerY = 100
    const radius = 90
    const fillHeight = (percentage / 100) * (radius * 2)
    const bottomY = centerY + radius
    const topY = bottomY - fillHeight
    
    const percentageValue = Math.round(percentage).toString()
    
    return (
      <g>
        {/* Define clip paths and masks for gradient effect */}
        <defs>
          {/* Clip path for the circle - used to restrict text to circle bounds */}
          <clipPath id="textCircleClip">
            <circle cx={centerX} cy={centerY} r={radius} />
          </clipPath>
          
          {/* Mask for filled area (white text) - just the fill rectangle */}
          {/* We'll combine this with clipPath on the text element to get intersection */}
          <mask id="filledMaskSimple">
            <rect width="200" height="200" fill="black" />
            <rect
              x={centerX - radius}
              y={topY}
              width={radius * 2}
              height={fillHeight}
              fill="white"
            />
          </mask>
          
          {/* Mask for unfilled area (orange text) - circle minus filled area */}
          <mask id="unfilledMask">
            {/* Start with circle area white (visible) */}
            <rect width="200" height="200" fill="black" />
            <circle cx={centerX} cy={centerY} r={radius} fill="white" />
            {/* Make filled area black (invisible) */}
            <rect
              x={centerX - radius}
              y={topY}
              width={radius * 2}
              height={fillHeight}
              fill="black"
            />
          </mask>
        </defs>
        
        {/* Percentage number - orange (unfilled area) */}
        <text
          x={centerX}
          y={centerY - 8}
          textAnchor="middle"
          dominantBaseline="middle"
          className="volume-percentage-text"
          fill="var(--color-primary)"
          mask="url(#unfilledMask)"
        >
          {percentageValue}
        </text>
        
        {/* Percentage number - white (filled area) */}
        <text
          x={centerX}
          y={centerY - 8}
          textAnchor="middle"
          dominantBaseline="middle"
          className="volume-percentage-text"
          fill="var(--color-bg-white)"
          mask="url(#filledMaskSimple)"
          clipPath="url(#textCircleClip)"
        >
          {percentageValue}
        </text>
        
        {/* Percent symbol - orange (unfilled area) */}
        <text
          x={centerX}
          y={centerY + 12}
          textAnchor="middle"
          dominantBaseline="middle"
          className="volume-percentage-symbol"
          fill="var(--color-primary)"
          mask="url(#unfilledMask)"
        >
          %
        </text>
        
        {/* Percent symbol - white (filled area) */}
        <text
          x={centerX}
          y={centerY + 12}
          textAnchor="middle"
          dominantBaseline="middle"
          className="volume-percentage-symbol"
          fill="var(--color-bg-white)"
          mask="url(#filledMaskSimple)"
          clipPath="url(#textCircleClip)"
        >
          %
        </text>
      </g>
    )
  }

  // Don't render detent notches for volume test - user requested to not show them

  return (
    <CircularDisplay hideCenterDot={true}>
      {/* Vertical fill */}
      {renderVerticalFill()}
      
      {/* Percentage Display with gradient effect */}
      {renderPercentageText()}
    </CircularDisplay>
  )
}

