import { observer } from 'mobx-react-lite'

import type { BoardObject } from '@/shared/types/boardObject'

import { useBoardSession } from '../../providers/BoardSessionProvider'
import { worldToScreen } from '../../services/geometry'
import type { Point } from '../../services/geometry'
import { isMindRoot } from '../../services/mindMap'
import type { MindControl, MindSpot } from '../../services/mindMap'

import { AddButton, CountBadge, Hint } from './MindControls.styles'

const buttonDistance = 28

const spotLabels: Record<MindSpot, string> = {
  right: 'on the right',
  left: 'on the left',
  top: 'above',
  bottom: 'below',
}

const spotDirections: Record<MindSpot, Point> = {
  right: { x: 1, y: 0 },
  left: { x: -1, y: 0 },
  top: { x: 0, y: -1 },
  bottom: { x: 0, y: 1 },
}

const edgePoint = (node: BoardObject, spot: MindSpot): Point => {
  const direction = spotDirections[spot]

  return {
    x: node.x + node.w / 2 + (direction.x * node.w) / 2,
    y: node.y + node.h / 2 + (direction.y * node.h) / 2,
  }
}

export const MindControls = observer(() => {
  const session = useBoardSession()

  const { ui } = session

  const node = session.selectedMindNode
  const isRoot = isMindRoot(node)
  const canAdd = session.canEdit && ui.editingId === null && ui.activeTool === 'select'

  const describe = (control: MindControl) => {
    if (control.kind === 'sibling') {
      return 'Add one beside it (Enter)'
    }

    return isRoot ? `Add a branch ${spotLabels[control.spot]}` : 'Add a branch (Tab)'
  }

  const renderControl = (target: BoardObject, control: MindControl) => {
    const anchor = worldToScreen(edgePoint(target, control.spot), ui.viewport)
    const direction = spotDirections[control.spot]
    const label = describe(control)

    const handleClick = () => {
      if (control.kind === 'sibling') {
        session.addMindSibling(target.id)

        return
      }

      session.addMindChild(target.id, control.side)
    }

    return (
      <AddButton
        key={`${control.kind}-${control.spot}`}
        type="button"
        $quiet={control.kind === 'sibling'}
        aria-label={label}
        title={label}
        style={{
          left: anchor.x + direction.x * buttonDistance,
          top: anchor.y + direction.y * buttonDistance,
        }}
        onClick={handleClick}
      >
        +
      </AddButton>
    )
  }

  const renderControls = () => {
    if (!canAdd || !node) {
      return null
    }

    return session.selectedMindControls.map((control) => renderControl(node, control))
  }

  const renderHint = () => {
    if (!canAdd || !node) {
      return null
    }

    if (isRoot) {
      return (
        <Hint>
          <strong>Tab</strong> adds a branch
          <strong>Shift + Tab</strong> adds one on the left
        </Hint>
      )
    }

    return (
      <Hint>
        <strong>Tab</strong> adds a branch
        <strong>Enter</strong> adds one beside it
      </Hint>
    )
  }

  const renderBadge = (collapsed: BoardObject) => {
    const isLeftward = session.mindFlowFor(collapsed.id) === 'left'
    const corner = worldToScreen(
      { x: isLeftward ? collapsed.x : collapsed.x + collapsed.w, y: collapsed.y },
      ui.viewport,
    )
    const count = session.countMindBranches(collapsed.id)
    const label = `Show ${count} hidden ${count === 1 ? 'branch' : 'branches'}`

    return (
      <CountBadge
        key={collapsed.id}
        type="button"
        aria-label={label}
        title={label}
        disabled={!session.canEdit}
        style={{ left: corner.x, top: corner.y }}
        onClick={() => session.toggleMindCollapse(collapsed.id)}
      >
        {count}
      </CountBadge>
    )
  }

  const renderBadges = () => {
    if (session.isExporting) {
      return null
    }

    return session.collapsedMindNodes.map(renderBadge)
  }

  return (
    <>
      {renderBadges()}
      {renderControls()}
      {renderHint()}
    </>
  )
})
