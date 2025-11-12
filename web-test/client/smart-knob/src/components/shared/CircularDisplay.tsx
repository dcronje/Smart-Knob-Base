import React from 'react'
import './CircularDisplay.css'

interface CircularDisplayProps {
  children: React.ReactNode
  className?: string
  hideCenterDot?: boolean
}

export const CircularDisplay: React.FC<CircularDisplayProps> = ({ children, className = '', hideCenterDot = false }) => {
  return (
    <div className={`circular-display ${className}`}>
      <div className="circle-container">
        <svg className="circle-svg" viewBox="0 0 200 200">
          {/* Circle background */}
          <circle
            cx="100"
            cy="100"
            r="90"
            fill="none"
            stroke="var(--color-bg-tertiary)"
            strokeWidth="2"
          />
          
          {children}
          
          {/* Center dot - only show if not hidden */}
          {!hideCenterDot && (
            <circle
              cx="100"
              cy="100"
              r="4"
              fill="var(--color-primary)"
            />
          )}
        </svg>
      </div>
    </div>
  )
}

interface AngleIndicatorProps {
  angle: number
  color?: string
  strokeWidth?: number
  innerRadius?: number
}

export const AngleIndicator: React.FC<AngleIndicatorProps> = ({ 
  angle, 
  color = 'var(--color-primary)', 
  strokeWidth = 4,
  innerRadius = 15
}) => {
  const centerX = 100
  const centerY = 100
  const radius = 90
  // Rotate by 180° so 0° is at the bottom, and invert direction
  const angleRad = ((-angle + 180) * Math.PI) / 180
  
  const outerX = centerX - radius * Math.sin(angleRad)
  const outerY = centerY - radius * Math.cos(angleRad)
  const innerX = centerX - (radius - innerRadius) * Math.sin(angleRad)
  const innerY = centerY - (radius - innerRadius) * Math.cos(angleRad)
  
  return (
    <line
      x1={innerX}
      y1={innerY}
      x2={outerX}
      y2={outerY}
      stroke={color}
      strokeWidth={strokeWidth}
    />
  )
}

interface AngleDisplayProps {
  currentAngle: number
  globalAngle?: number
  subtitle?: string
  className?: string
}

export const AngleDisplay: React.FC<AngleDisplayProps> = ({ 
  currentAngle, 
  globalAngle, 
  subtitle,
  className = ''
}) => {
  return (
    <div className={`angle-display ${className}`}>
      <div className="current-angle">{currentAngle.toFixed(1)}°</div>
      {globalAngle !== undefined && (
        <div className="global-angle">Global: {globalAngle.toFixed(1)}°</div>
      )}
      {subtitle && (
        <div className="subtitle">{subtitle}</div>
      )}
    </div>
  )
}
