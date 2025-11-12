import React from 'react'
import './Checkbox.css'

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string
  error?: string
}

export const Checkbox: React.FC<CheckboxProps> = ({
  label,
  error,
  className = '',
  id,
  ...props
}) => {
  const checkboxId = id || `checkbox-${Math.random().toString(36).substr(2, 9)}`
  const classes = [
    'checkbox-field',
    error ? 'checkbox-error' : '',
    className
  ].filter(Boolean).join(' ')

  return (
    <div className="checkbox-wrapper">
      <label htmlFor={checkboxId} className="checkbox-label">
        <input
          type="checkbox"
          id={checkboxId}
          className={classes}
          {...props}
        />
        <span className="checkbox-custom"></span>
        {label && <span className="checkbox-label-text">{label}</span>}
      </label>
      {error && (
        <span className="checkbox-error-message">{error}</span>
      )}
    </div>
  )
}

