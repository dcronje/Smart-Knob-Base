import { useEffect, useState } from 'react'
import { useSetHapticsConfigMutation } from '../../hooks/api'

interface SnapTestConfig {
  detentCount: number
  strength: number
  startAngle: number
  firstEndStop: number | null
  secondEndStop: number | null
  globalAngleRevolutionsOffset: number | null
}

export const useSnapTestConfig = () => {
  const [configId] = useState(() => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    return Array.from({ length: 10 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
  })

  const defaultConfig: SnapTestConfig = {
    detentCount: 24,
    strength: 2.0,
    startAngle: 0,
    firstEndStop: null,
    secondEndStop: null,
    globalAngleRevolutionsOffset: null,
  }

  const [config, setConfig] = useState<SnapTestConfig>(defaultConfig)
  const [originalConfig, setOriginalConfig] = useState<SnapTestConfig>(defaultConfig)
  const [lastSendError, setLastSendError] = useState<string | null>(null)
  const [lastSendSuccess, setLastSendSuccess] = useState<boolean>(false)
  const [initialSendAttempted, setInitialSendAttempted] = useState<boolean>(false)

  const [setHapticsConfig, { loading: configLoading }] = useSetHapticsConfigMutation()

  useEffect(() => {
    if (!initialSendAttempted) {
      setInitialSendAttempted(true)
      sendConfigToDevice(defaultConfig)
    }
  }, [])

  const hasChanges = JSON.stringify(config) !== JSON.stringify(originalConfig)

  const sendConfigToDevice = async (configToSend: SnapTestConfig) => {
    try {
      setLastSendError(null)

      const graphqlConfig = {
        configId,
        angle: configToSend.startAngle,
        detentCount: configToSend.detentCount,
        snapDetents: true,
        strength: configToSend.strength,
        firstEndStop: configToSend.firstEndStop ?? undefined,
        secondEndStop: configToSend.secondEndStop ?? undefined,
        globalAngleRevolutionsOffset: configToSend.globalAngleRevolutionsOffset ?? 0,
      }

      console.log('⚡ [SnapTest] Sending config to device:', configToSend)
      console.log('⚡ [SnapTest] GraphQL config:', graphqlConfig)

      const result = await setHapticsConfig({
        variables: {
          config: graphqlConfig
        }
      })

      if (result.data?.sendHapticsConfig?.success) {
        console.log('✅ Device response:', result.data.sendHapticsConfig.message)
        setLastSendSuccess(true)
        setOriginalConfig(configToSend)
      } else {
        const errorMsg = result.data?.sendHapticsConfig?.message || 'Config was not applied successfully'
        console.error('❌ Config not applied:', errorMsg)
        setLastSendSuccess(false)
        setLastSendError(errorMsg)
      }
    } catch (error) {
      console.error('❌ Failed to send snap test config:', error)
      setLastSendSuccess(false)
      setLastSendError(error instanceof Error ? error.message : 'Unknown error occurred')
    }
  }

  const handleConfigChange = (field: keyof SnapTestConfig, value: any) => {
    setConfig(prev => {
      let newConfig = { ...prev, [field]: value }

      if (field === 'startAngle' || field === 'firstEndStop' || field === 'secondEndStop') {
        if (value !== null) {
          newConfig[field] = Math.round(value)
        }
      }

      if (field === 'firstEndStop') {
        if (value === null) {
          newConfig.secondEndStop = null
          newConfig.globalAngleRevolutionsOffset = null
        }
      }

      if (field === 'globalAngleRevolutionsOffset') {
        if (value === null) {
          newConfig.globalAngleRevolutionsOffset = null
        } else {
          newConfig.globalAngleRevolutionsOffset = Math.max(0, Math.min(5, Math.round(value)))
        }
      }

      if (field === 'firstEndStop' || field === 'secondEndStop') {
        const firstEndStop = field === 'firstEndStop' ? Math.round(value) : newConfig.firstEndStop
        const secondEndStop = field === 'secondEndStop' ? Math.round(value) : newConfig.secondEndStop
        const revolutionsOffset = newConfig.globalAngleRevolutionsOffset

        if (firstEndStop !== null && secondEndStop !== null) {
          if (revolutionsOffset !== null) {
            if (secondEndStop < firstEndStop) {
              newConfig.secondEndStop = firstEndStop
            }
          } else {
            if (secondEndStop - firstEndStop < 30) {
              newConfig.secondEndStop = firstEndStop + 30
            }
          }
        }
      }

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

