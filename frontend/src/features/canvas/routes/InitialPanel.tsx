import { useEffect } from 'react'

import { useBoardSession } from '../providers/BoardSessionProvider'
import type { BoardPanel } from '../store/CanvasUiStore'

type InitialPanelProps = {
  panel: BoardPanel | null
}

export const InitialPanel = (props: InitialPanelProps) => {
  const { panel } = props

  const session = useBoardSession()

  useEffect(() => {
    if (panel) {
      session.ui.openPanel(panel)
    }
  }, [panel, session])

  return null
}
