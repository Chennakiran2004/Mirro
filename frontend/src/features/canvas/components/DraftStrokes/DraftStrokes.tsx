import { observer } from 'mobx-react-lite'
import { Line } from 'react-konva'

import { useBoardSession } from '../../providers/BoardSessionProvider'
import { strokeTension } from '../../services/penCatalog'

export const DraftStrokes = observer(() => {
  const session = useBoardSession()

  const renderDrafts = () =>
    session.presence.drafts.map((draft) => (
      <Line
        key={draft.id}
        points={draft.points}
        stroke={draft.color}
        strokeWidth={draft.width}
        opacity={draft.opacity}
        tension={strokeTension}
        lineCap="round"
        lineJoin="round"
        listening={false}
      />
    ))

  return <>{renderDrafts()}</>
})
