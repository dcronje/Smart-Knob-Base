import React from 'react'
import './Label.css'

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  children: React.ReactNode
  required?: boolean
}

export const Label: React.FC<LabelProps> = ({
  children,
  required = false,
  className = '',
  ...props
}) => {
  const classes = [
    'label',
    required ? 'label-required' : '',
    className
  ].filter(Boolean).join(' ')

  return (
    <label className={classes} {...props}>
      {children}
      {required && <span className="label-asterisk">*</span>}
    </label>
  )
}

