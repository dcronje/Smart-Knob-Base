import React from 'react'
import { Label } from './Label'
import './Select.css'

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  fullWidth?: boolean
  options: Array<{ value: string; label: string }>
}

export const Select: React.FC<SelectProps> = ({
  label,
  error,
  fullWidth = false,
  options,
  className = '',
  id,
  ...props
}) => {
  const selectId = id || `select-${Math.random().toString(36).substr(2, 9)}`
  const classes = [
    'select-field',
    fullWidth ? 'select-full-width' : '',
    error ? 'select-error' : '',
    className
  ].filter(Boolean).join(' ')

  return (
    <div className="select-wrapper">
      {label && (
        <Label htmlFor={selectId} className="select-label">
          {label}
        </Label>
      )}
      <div className="select-container">
        <select
          id={selectId}
          className={classes}
          {...props}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <span className="select-chevron">▶</span>
      </div>
      {error && (
        <span className="select-error-message">{error}</span>
      )}
    </div>
  )
}

