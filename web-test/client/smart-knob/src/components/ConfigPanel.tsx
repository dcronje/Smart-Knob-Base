import React, { useState } from 'react'
import { MotorConfigTab } from './MotorConfigTab'
import { TemperatureConfigTab } from './TemperatureConfigTab'

interface ConfigPanelProps {
  isOpen: boolean
  onClose: () => void
}

type TabType = 'motor' | 'temperature'

// Flat icon components
const MotorIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3"/>
    <path d="M12 1v6m0 6v6M5.64 5.64l4.24 4.24m4.24 4.24l4.24 4.24M1 12h6m6 0h6M5.64 18.36l4.24-4.24m4.24-4.24l4.24-4.24"/>
  </svg>
)

const TemperatureIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"/>
    <line x1="12" y1="2" x2="12" y2="4"/>
    <line x1="12" y1="20" x2="12" y2="22"/>
  </svg>
)

export const ConfigPanel = ({ isOpen, onClose }: ConfigPanelProps) => {
  const [activeTab, setActiveTab] = useState<TabType>('motor')

  const tabs = [
    { id: 'motor' as TabType, label: 'Motor', icon: <MotorIcon /> },
    { id: 'temperature' as TabType, label: 'Temperature', icon: <TemperatureIcon /> },
  ]

  const renderTabContent = () => {
    switch (activeTab) {
      case 'motor':
        return <MotorConfigTab />
      case 'temperature':
        return <TemperatureConfigTab />
      default:
        return <MotorConfigTab />
    }
  }

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div 
          className="config-backdrop"
          onClick={onClose}
        />
      )}
      
      {/* Panel */}
      <div className={`config-panel ${isOpen ? 'open' : ''}`}>
        {/* Header */}
        <div className="config-header">
          <h2>Configuration</h2>
        </div>
        
        {/* Tabs */}
        <div className="config-tabs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span className="tab-icon">{tab.icon}</span>
              <span className="tab-label">{tab.label}</span>
            </button>
          ))}
        </div>
        
        {/* Tab Content */}
        <div className="config-content">
          {renderTabContent()}
        </div>
      </div>
    </>
  )
}
