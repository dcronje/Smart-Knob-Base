import { useState, useEffect } from 'react'
import { useSetHapticsConfigMutation } from '../../hooks/api'

interface DetentsTestConfig {
  detentCount: number
  strength: number
  startAngle: number
  firstEndStop: number | null
  secondEndStop: number | null
  globalAngleRevolutionsOffset: number | null
  snapDetents: boolean
}

export const useDetentsTestConfig = () => {
  // Generate a unique 10-character config ID for this session
  const [configId] = useState(() => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    return Array.from({ length: 10 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
  })

  // Default detents test configuration
  const defaultConfig: DetentsTestConfig = {
    detentCount: 32,
    strength: 2.0,
    startAngle: 180,
    firstEndStop: null,
    secondEndStop: null,
    globalAngleRevolutionsOffset: null,
    snapDetents: true,
  }

  const [config, setConfig] = useState<DetentsTestConfig>(defaultConfig)
  const [originalConfig, setOriginalConfig] = useState<DetentsTestConfig>(defaultConfig)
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

  const sendConfigToDevice = async (configToSend: DetentsTestConfig) => {
    try {
      setLastSendError(null) // Clear previous error
      
      const graphqlConfig = {
        configId: configId,
        angle: configToSend.startAngle,
        detentCount: configToSend.detentCount,
        snapDetents: configToSend.snapDetents,
        strength: configToSend.strength,
        firstEndStop: configToSend.firstEndStop ?? undefined,
        secondEndStop: configToSend.secondEndStop ?? undefined,
        globalAngleRevolutionsOffset: configToSend.globalAngleRevolutionsOffset ?? 0,
      }
      
      console.log('🔍 [Frontend] Sending config to device:', configToSend)
      console.log('🔍 [Frontend] GraphQL config:', graphqlConfig)
      
      const result = await setHapticsConfig({
        variables: {
          config: graphqlConfig
        }
      })
      
      if (result.data?.sendHapticsConfig?.success) {
        console.log('✅ Detents test config sent to device:', configToSend)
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
      console.error('❌ Failed to send detents test config:', error)
      setLastSendSuccess(false)
      setLastSendError(error instanceof Error ? error.message : 'Unknown error occurred')
    }
  }

  const handleConfigChange = (field: keyof DetentsTestConfig, value: any) => {
    setConfig(prev => {
      let newConfig = { ...prev, [field]: value }
      
      // Convert angle values to integers (whole degrees)
      if (field === 'startAngle' || field === 'firstEndStop' || field === 'secondEndStop') {
        if (value !== null) {
          newConfig[field] = Math.round(value)
        }
      }
      
      // Handle end stop logic
      if (field === 'firstEndStop') {
        if (value === null) {
          // Disable second end stop and revolutions offset if first is disabled
          newConfig.secondEndStop = null
          newConfig.globalAngleRevolutionsOffset = null
        }
      }
      
      // Handle revolutions offset logic
      if (field === 'globalAngleRevolutionsOffset') {
        if (value === null) {
          // Disable revolutions offset
          newConfig.globalAngleRevolutionsOffset = null
        } else {
          // Ensure revolutions offset is an integer between 0 and 5
          newConfig.globalAngleRevolutionsOffset = Math.max(0, Math.min(5, Math.round(value)))
        }
      }
      
      // Validate end stop constraints
      if (field === 'firstEndStop' || field === 'secondEndStop') {
        const firstEndStop = field === 'firstEndStop' ? Math.round(value) : newConfig.firstEndStop
        const secondEndStop = field === 'secondEndStop' ? Math.round(value) : newConfig.secondEndStop
        const revolutionsOffset = newConfig.globalAngleRevolutionsOffset
        
        if (firstEndStop !== null && secondEndStop !== null) {
          if (revolutionsOffset !== null) {
            // When revolutions offset is enabled, end stops can be the same value
            // but second can't be less than first
            if (secondEndStop < firstEndStop) {
              newConfig.secondEndStop = firstEndStop
            }
          } else {
            // When revolutions offset is disabled, require minimum 30 degrees between end stops
            if (secondEndStop - firstEndStop < 30) {
              newConfig.secondEndStop = firstEndStop + 30
            }
          }
        }
      }
      
      // Adjust detent count if end stops are set
      if (field === 'firstEndStop' || field === 'secondEndStop' || field === 'detentCount') {
        const firstEndStop = field === 'firstEndStop' ? Math.round(value) : newConfig.firstEndStop
        const secondEndStop = field === 'secondEndStop' ? Math.round(value) : newConfig.secondEndStop
        const detentCount = field === 'detentCount' ? value : newConfig.detentCount
        
        if (firstEndStop !== null && secondEndStop !== null) {
          const maxDetents = Math.floor(Math.abs(secondEndStop - firstEndStop))
          if (detentCount > maxDetents) {
            newConfig.detentCount = maxDetents
          }
        }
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
