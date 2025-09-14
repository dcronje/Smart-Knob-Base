import React from 'react'
import './ConfigForm.css'

interface FormFieldProps {
  label: string
  type: 'number' | 'text' | 'checkbox'
  value: any
  onChange: (value: any) => void
  min?: number
  max?: number
  step?: number
  placeholder?: string
  disabled?: boolean
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  type,
  value,
  onChange,
  min,
  max,
  step,
  placeholder,
  disabled = false
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (type === 'number') {
      const numValue = parseFloat(e.target.value)
      onChange(isNaN(numValue) ? 0 : numValue)
    } else if (type === 'checkbox') {
      onChange(e.target.checked)
    } else {
      onChange(e.target.value)
    }
  }

  return (
    <div className="form-group">
      <label htmlFor={label.toLowerCase().replace(/\s+/g, '-')}>
        {type === 'checkbox' ? (
          <>
            <input
              type="checkbox"
              checked={value}
              onChange={handleChange}
              disabled={disabled}
            />
            {label}
          </>
        ) : (
          <>
            {label}:
            <input
              type={type}
              id={label.toLowerCase().replace(/\s+/g, '-')}
              value={value}
              onChange={handleChange}
              min={min}
              max={max}
              step={step}
              placeholder={placeholder}
              disabled={disabled}
            />
          </>
        )}
      </label>
    </div>
  )
}

interface ConfigFormProps {
  title: string
  children: React.ReactNode
  onSubmit?: () => void
  submitText?: string
  submitDisabled?: boolean
  className?: string
}

export const ConfigForm: React.FC<ConfigFormProps> = ({
  title,
  children,
  onSubmit,
  submitText = 'Apply Configuration',
  submitDisabled = false,
  className = ''
}) => {
  return (
    <div className={`config-form ${className}`}>
      <h3>{title}</h3>
      <div className="form-fields">
        {children}
      </div>
      {onSubmit && (
        <button 
          type="button" 
          className="apply-config-button"
          onClick={onSubmit}
          disabled={submitDisabled}
        >
          {submitText}
        </button>
      )}
    </div>
  )
}
