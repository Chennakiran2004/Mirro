import { observer } from 'mobx-react-lite'

import { useBoardSession } from '../../providers/BoardSessionProvider'
import { worldToScreen } from '../../services/geometry'
import type { Peer } from '../../store/PresenceStore'

import { Cursor, Label, Layer } from './RemoteCursors.styles'

export const RemoteCursors = observer(() => {
  const session = useBoardSession()

  const { viewport } = session.ui

  const renderArrow = (color: string) => (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path d="M2 2l13 5-5.5 2L7 15z" fill={color} stroke="#FFFFFF" strokeWidth="1" />
    </svg>
  )

  const renderCursor = (peer: Peer) => {
    if (!peer.cursor) {
      return null
    }

    const position = worldToScreen(peer.cursor, viewport)

    return (
      <Cursor key={peer.clientId} $x={position.x} $y={position.y}>
        {renderArrow(peer.user.color)}
        <Label $color={peer.user.color}>{peer.user.name}</Label>
      </Cursor>
    )
  }

  return <Layer>{session.presence.peersWithCursor.map(renderCursor)}</Layer>
})
