import { useState, useEffect } from 'react'
import { useSetHapticsConfigMutation } from '../../hooks/api'

interface DetentsTestConfig {
  detentCount: number
  strength: number
  startAngle: number
  firstEndStop: number | null
  secondEndStop: number | null
}

export const useDetentsTestConfig = () => {
  // Generate a unique 10-character config ID for this session
  const [configId] = useState(() => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    return Array.from({ length: 10 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
  })

  const [config, setConfig] = useState<DetentsTestConfig>({
    detentCount: 32,
    strength: 2.0,
    startAngle: 180,
    firstEndStop: null,
    secondEndStop: null,
  })

  const [lastSendError, setLastSendError] = useState<string | null>(null)
  const [lastSendSuccess, setLastSendSuccess] = useState<boolean>(false)

  // GraphQL mutation for sending haptics config
  const [setHapticsConfig, { loading: configLoading }] = useSetHapticsConfigMutation()

  // Send initial config when component mounts
  useEffect(() => {
    sendConfigToDevice(config)
  }, []) // Only run once on mount

  // Send config changes to device
  useEffect(() => {
    // Debounce config changes to avoid sending too frequently
    const timeoutId = setTimeout(() => {
      sendConfigToDevice(config)
    }, 500) // 500ms debounce

    return () => clearTimeout(timeoutId)
  }, [config])

  const sendConfigToDevice = async (config: DetentsTestConfig) => {
    try {
      setLastSendError(null) // Clear previous error
      await setHapticsConfig({
        variables: {
          config: {
            configId: configId,
            angle: config.startAngle,
            detentCount: config.detentCount,
            snapDetents: true, // Always snap to detents in test mode
            strength: config.strength,
            firstEndStop: config.firstEndStop || undefined,
            secondEndStop: config.secondEndStop || undefined,
            globalAngleRevolutionsOffset: 0, // Start from 0 for testing
          }
        }
      })
      console.log('✅ Detents test config sent to device:', config)
      setLastSendSuccess(true)
    } catch (error) {
      console.error('❌ Failed to send detents test config:', error)
      setLastSendSuccess(false)
      setLastSendError(error instanceof Error ? error.message : 'Unknown error occurred')
    }
  }

  const handleConfigChange = (field: keyof DetentsTestConfig, value: any) => {
    setConfig(prev => ({
      ...prev,
      [field]: value
    }))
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
    handleConfigChange,
    retrySendConfig
  }
}
