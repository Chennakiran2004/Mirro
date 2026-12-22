import { observer } from 'mobx-react-lite'
import { useTheme } from 'styled-components'

import { useCanvasUiStore } from '../../providers/CanvasUiStoreProvider'
import { toolCatalog } from '../../services/toolCatalog'

import { EmptyHint, EmptyState, EmptyTitle, Surface } from './CanvasSurface.styles'

export const CanvasSurface = observer(() => {
  const theme = useTheme()

  const canvasUiStore = useCanvasUiStore()

  const { activeTool, zoom } = canvasUiStore

  const activeToolLabel = toolCatalog.find((tool) => tool.id === activeTool)?.label ?? ''

  const cellSize = Math.max(8, Math.round(theme.sizes.gridCell * zoom))

  const renderEmptyState = () => (
    <EmptyState>
      <EmptyTitle>This board is empty</EmptyTitle>
      <EmptyHint>Active tool: {activeToolLabel}</EmptyHint>
    </EmptyState>
  )

  return <Surface $cell={cellSize}>{renderEmptyState()}</Surface>
})
