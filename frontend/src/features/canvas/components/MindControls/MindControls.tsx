import { observer } from 'mobx-react-lite'

import { useBoardSession } from '../../providers/BoardSessionProvider'
import { worldToScreen } from '../../services/geometry'

import { AddButton, Hint } from './MindControls.styles'

const buttonGap = 10

export const MindControls = observer(() => {
  const session = useBoardSession()

  const { ui } = session

  const node = session.selectedMindNode

  if (!session.canEdit || !node || ui.editingId !== null || ui.activeTool !== 'select') {
    return null
  }

  const anchor = worldToScreen({ x: node.x + node.w, y: node.y + node.h / 2 }, ui.viewport)

  return (
    <>
      <AddButton
        type="button"
        aria-label="Add a branch"
        title="Add a branch (Tab)"
        style={{ left: anchor.x + buttonGap, top: anchor.y }}
        onClick={() => session.addMindChild(node.id)}
      >
        +
      </AddButton>
      <Hint>
        <strong>Tab</strong> adds a branch
        <strong>Enter</strong> adds one beside it
      </Hint>
    </>
  )
})
