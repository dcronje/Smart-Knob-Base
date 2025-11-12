import React from 'react'
import './Alert.css'

export type AlertVariant = 'success' | 'error' | 'warning' | 'info'

export interface AlertProps {
  variant: AlertVariant
  children: React.ReactNode
  title?: string
  className?: string
  onClose?: () => void
}

export const Alert: React.FC<AlertProps> = ({
  variant,
  children,
  title,
  className = '',
  onClose
}) => {
  const classes = [
    'alert',
    `alert-${variant}`,
    className
  ].filter(Boolean).join(' ')

  const icons = {
    success: '✓',
    error: '✕',
    warning: '⚠',
    info: 'ℹ'
  }

  return (
    <div className={classes}>
      <div className="alert-content">
        <span className="alert-icon">{icons[variant]}</span>
        <div className="alert-body">
          {title && <div className="alert-title">{title}</div>}
          <div className="alert-message">{children}</div>
        </div>
      </div>
      {onClose && (
        <button
          type="button"
          className="alert-close"
          onClick={onClose}
          aria-label="Close"
        >
          ✕
        </button>
      )}
    </div>
  )
}

