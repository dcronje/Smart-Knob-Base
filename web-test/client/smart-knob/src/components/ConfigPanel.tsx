import React, { useState } from 'react'
import { HapticsConfigTab } from './HapticsConfigTab'
import { LightingConfigTab } from './LightingConfigTab'
import { MotorConfigTab } from './MotorConfigTab'
import { TemperatureConfigTab } from './TemperatureConfigTab'

interface ConfigPanelProps {
  isOpen: boolean
  onClose: () => void
}

type TabType = 'haptics' | 'lighting' | 'motor' | 'temperature'

export const ConfigPanel = ({ isOpen, onClose }: ConfigPanelProps) => {
  const [activeTab, setActiveTab] = useState<TabType>('haptics')

  const tabs = [
    { id: 'haptics' as TabType, label: 'Haptics', icon: '🎛️' },
    { id: 'lighting' as TabType, label: 'Lighting', icon: '💡' },
    { id: 'motor' as TabType, label: 'Motor', icon: '⚙️' },
    { id: 'temperature' as TabType, label: 'Temperature', icon: '🌡️' },
  ]

  const renderTabContent = () => {
    switch (activeTab) {
      case 'haptics':
        return <HapticsConfigTab />
      case 'lighting':
        return <LightingConfigTab />
      case 'motor':
        return <MotorConfigTab />
      case 'temperature':
        return <TemperatureConfigTab />
      default:
        return <HapticsConfigTab />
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
          <button 
            className="close-button"
            onClick={onClose}
            title="Close"
          >
            ×
          </button>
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
