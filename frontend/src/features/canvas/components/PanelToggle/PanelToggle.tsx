import { observer } from 'mobx-react-lite'

import { Button } from '@/shared/components'

import { useBoardSession } from '../../providers/BoardSessionProvider'
import type { BoardPanel } from '../../store/CanvasUiStore'

type PanelToggleProps = {
  panel: BoardPanel
  label: string
}

export const PanelToggle = observer((props: PanelToggleProps) => {
  const { panel, label } = props

  const session = useBoardSession()

  const isActive = session.ui.activePanel === panel

  const renderLabel = () => label

  return (
    <Button
      variant={isActive ? 'accent' : 'outlineOnInk'}
      aria-pressed={isActive}
      onClick={() => session.ui.togglePanel(panel)}
    >
      {renderLabel()}
    </Button>
  )
})
