import { observer } from 'mobx-react-lite'

import { useBoardSession } from '../../providers/BoardSessionProvider'
import { connectorHintFor } from '../../services/connectorHint'

import { Hint } from './ConnectorHint.styles'

export const ConnectorHint = observer(() => {
  const session = useBoardSession()

  const { ui } = session

  if (!session.canEdit || ui.activeTool !== 'connector') {
    return null
  }

  const hasTarget = ui.connectorTargetId !== null

  return (
    <Hint role="status" $ready={hasTarget}>
      {connectorHintFor({
        hasSource: ui.connectorSourceId !== null,
        isDragging: ui.connectorDraftPoint !== null,
        hasTarget,
      })}
    </Hint>
  )
})
