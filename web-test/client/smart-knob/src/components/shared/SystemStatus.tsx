import { useEffect, useState } from 'react'
import { gql } from '@apollo/client'
import { useApolloClient } from '@apollo/client/react'
import './SystemStatus.css'

const SYSTEM_EVENT_SUB = gql`
  subscription SystemEvent($deviceId: String) {
    systemEvent(deviceId: $deviceId) {
      __typename
      ... on ReadyBeaconEvent { id timestamp deviceId nonce bootId }
      ... on ReadyAckEvent { id timestamp deviceId }
      ... on ServiceStateChangeEvent { id timestamp deviceId group status faultCode }
      ... on HeartbeatEvent { id timestamp deviceId bootId uptimeMs }
    }
  }
`

type Props = { deviceId?: string }

export function SystemStatus({ deviceId }: Props) {
  const client = useApolloClient()
  const [status, setStatus] = useState<string>('Standby')

  useEffect(() => {
    const subscription = client.subscribe({
      query: SYSTEM_EVENT_SUB,
      variables: { deviceId },
    }).subscribe({
      next: ({ data }) => {
        const evt = data?.systemEvent
        if (!evt) return
        switch (evt.__typename) {
          case 'ReadyBeaconEvent':
            setStatus('Ready (beacon)')
            break
          case 'ReadyAckEvent':
            setStatus('Ready (acknowledged)')
            break
          case 'ServiceStateChangeEvent':
            setStatus(`${evt.group}: ${evt.status}${evt.faultCode ? ` (F${evt.faultCode})` : ''}`)
            break
          case 'HeartbeatEvent':
            setStatus('Online')
            break
        }
      },
      error: (e) => console.error('SystemStatus subscription error:', e),
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [client, deviceId])

  return (
    <div className="system-status">
      <div className="cyberpunk-box">
        <div className="cyberpunk-box-inner">
          {status.toUpperCase()}
        </div>
      </div>
    </div>
  )
}


