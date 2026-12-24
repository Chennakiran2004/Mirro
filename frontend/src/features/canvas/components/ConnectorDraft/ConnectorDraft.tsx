import { observer } from 'mobx-react-lite'
import { Line } from 'react-konva'
import { useTheme } from 'styled-components'

import { useBoardSession } from '../../providers/BoardSessionProvider'
import { draftConnectorPoints, rectHolds } from '../../services/geometry'

const dashPattern = [8, 6]

export const ConnectorDraft = observer(() => {
  const theme = useTheme()

  const session = useBoardSession()

  const { ui } = session

  const source = ui.connectorSourceId ? session.objects.get(ui.connectorSourceId) : undefined
  const target = ui.connectorTargetId ? session.objects.get(ui.connectorTargetId) : undefined
  const pointer = ui.connectorDraftPoint

  if (!source || !pointer || (!target && rectHolds(source, pointer))) {
    return null
  }

  return (
    <Line
      points={draftConnectorPoints(source, pointer, target)}
      stroke={theme.colors.accent}
      strokeWidth={2 / ui.zoom}
      dash={dashPattern.map((length) => length / ui.zoom)}
      lineCap="round"
      listening={false}
    />
  )
})
