import { observer } from 'mobx-react-lite'

import { useBoardSession } from '../../providers/BoardSessionProvider'
import type { ConnectionStatus } from '../../store/BoardSession'

import { Badge } from './ConnectionBadge.styles'

const labels: Record<ConnectionStatus, string> = {
  connecting: 'Connecting',
  connected: 'Live',
  disconnected: 'Offline',
}

export const ConnectionBadge = observer(() => {
  const session = useBoardSession()

  const { status } = session

  const renderLabel = () => labels[status]

  return (
    <Badge $online={status === 'connected'} role="status">
      {renderLabel()}
    </Badge>
  )
})
