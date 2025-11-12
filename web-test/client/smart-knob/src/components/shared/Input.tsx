import React from 'react'
import { Label } from './Label'
import './Input.css'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  fullWidth?: boolean
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  fullWidth = false,
  className = '',
  id,
  ...props
}) => {
  const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`
  const classes = [
    'input-field',
    fullWidth ? 'input-full-width' : '',
    error ? 'input-error' : '',
    className
  ].filter(Boolean).join(' ')

  return (
    <div className="input-wrapper">
      {label && (
        <Label htmlFor={inputId} className="input-label">
          {label}
        </Label>
      )}
      <input
        id={inputId}
        className={classes}
        {...props}
      />
      {error && (
        <span className="input-error-message">{error}</span>
      )}
    </div>
  )
}

