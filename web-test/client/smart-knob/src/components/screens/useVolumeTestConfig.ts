import { useState, useEffect } from 'react'
import { useSetHapticsConfigMutation } from '../../hooks/api'

interface VolumeTestConfig {
  revolutionOffset: number
  detentsEnabled: boolean
  detentsPerPercent: number
  strength: number
  startAngle: number
}

export const useVolumeTestConfig = () => {
  // Generate a unique 10-character config ID for this session
  const [configId] = useState(() => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    return Array.from({ length: 10 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
  })

  // Default volume test configuration
  const defaultConfig: VolumeTestConfig = {
    revolutionOffset: 0,
    detentsEnabled: false,
    detentsPerPercent: 1.0,
    strength: 2.0,
    startAngle: 180,
  }

  const [config, setConfig] = useState<VolumeTestConfig>(defaultConfig)
  const [originalConfig, setOriginalConfig] = useState<VolumeTestConfig>(defaultConfig)
  const [lastSendError, setLastSendError] = useState<string | null>(null)
  const [lastSendSuccess, setLastSendSuccess] = useState<boolean>(false)
  const [initialSendAttempted, setInitialSendAttempted] = useState<boolean>(false)

  // GraphQL mutation for sending haptics config
  const [setHapticsConfig, { loading: configLoading }] = useSetHapticsConfigMutation()

  // Send initial config when component mounts
  useEffect(() => {
    if (!initialSendAttempted) {
      setInitialSendAttempted(true)
      sendConfigToDevice(defaultConfig)
    }
  }, []) // Only run once on mount

  // Check if config has changed
  const hasChanges = JSON.stringify(config) !== JSON.stringify(originalConfig)

  const sendConfigToDevice = async (configToSend: VolumeTestConfig) => {
    try {
      setLastSendError(null) // Clear previous error
      
      // Calculate detent count: if detents enabled, calculate based on detents per percent
      // 100% range with detents per percent = 100 * detentsPerPercent detents
      const detentCount = configToSend.detentsEnabled 
        ? Math.max(1, Math.round(100 * configToSend.detentsPerPercent))
        : 0
      
      // For volume control, use single end stop approach with revolutions offset
      // This creates a range from startAngle to startAngle + (revolutionOffset + 1) * 360
      // 0% = startAngle, 100% = startAngle + (revolutionOffset + 1) * 360
      const firstEndStop = configToSend.startAngle
      // Don't send secondEndStop - use single end stop mode
      // The firmware will create the second barrier at startAngle + 360, then extend with revolutions offset
      
      const graphqlConfig = {
        configId: configId,
        angle: configToSend.startAngle,
        detentCount: detentCount,
        snapDetents: configToSend.detentsEnabled,
        strength: configToSend.strength,
        firstEndStop: firstEndStop,
        secondEndStop: undefined, // Use single end stop mode
        globalAngleRevolutionsOffset: configToSend.revolutionOffset,
      }
      
      console.log('🔍 [VolumeTest] Sending config to device:', configToSend)
      console.log('🔍 [VolumeTest] GraphQL config:', graphqlConfig)
      
      const result = await setHapticsConfig({
        variables: {
          config: graphqlConfig
        }
      })
      
      if (result.data?.sendHapticsConfig?.success) {
        console.log('✅ Volume test config sent to device:', configToSend)
        console.log('✅ Device response:', result.data.sendHapticsConfig.message)
        setLastSendSuccess(true)
        setOriginalConfig(configToSend) // Update original config after successful send
      } else {
        const errorMsg = result.data?.sendHapticsConfig?.message || 'Config was not applied successfully'
        console.error('❌ Config not applied:', errorMsg)
        setLastSendSuccess(false)
        setLastSendError(errorMsg)
      }
    } catch (error) {
      console.error('❌ Failed to send volume test config:', error)
      setLastSendSuccess(false)
      setLastSendError(error instanceof Error ? error.message : 'Unknown error occurred')
    }
  }

  const handleConfigChange = (field: keyof VolumeTestConfig, value: any) => {
    setConfig(prev => {
      let newConfig = { ...prev, [field]: value }
      
      // Convert angle values to integers (whole degrees)
      if (field === 'startAngle') {
        if (value !== null) {
          newConfig[field] = Math.round(value)
        }
      }
      
      // Handle revolution offset logic
      if (field === 'revolutionOffset') {
        // Ensure revolutions offset is an integer between 0 and 5
        newConfig.revolutionOffset = Math.max(0, Math.min(5, Math.round(value)))
      }
      
      // Handle detents per percent
      if (field === 'detentsPerPercent') {
        // Ensure detents per percent is between 0.5 and 10, rounded to nearest 0.5
        const rounded = Math.round(parseFloat(value) * 2) / 2
        newConfig.detentsPerPercent = Math.max(0.5, Math.min(10, rounded))
      }
      
      return newConfig
    })
  }

  const sendConfig = () => {
    sendConfigToDevice(config)
  }

  const retrySendConfig = () => {
    sendConfigToDevice(config)
  }

  return {
    configId,
    config,
    configLoading,
    lastSendError,
    lastSendSuccess,
    hasChanges,
    handleConfigChange,
    sendConfig,
    retrySendConfig
  }
}

