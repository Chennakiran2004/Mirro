import { observer } from 'mobx-react-lite'

import { Button } from '@/shared/components'

import { useBoardSession } from '../../providers/BoardSessionProvider'

import { Group } from './HistoryControl.styles'

export const HistoryControl = observer(() => {
  const session = useBoardSession()

  const { canUndo, canRedo, undo, redo } = session

  const renderUndo = () => (
    <Button variant="outlineOnInk" disabled={!canUndo} onClick={undo}>
      Undo
    </Button>
  )

  const renderRedo = () => (
    <Button variant="outlineOnInk" disabled={!canRedo} onClick={redo}>
      Redo
    </Button>
  )

  return (
    <Group>
      {renderUndo()}
      {renderRedo()}
    </Group>
  )
})
