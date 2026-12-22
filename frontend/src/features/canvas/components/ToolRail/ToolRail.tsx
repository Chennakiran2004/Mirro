import { observer } from 'mobx-react-lite'

import { useCanvasUiStore } from '../../providers/CanvasUiStoreProvider'
import { toolCatalog } from '../../services/toolCatalog'
import type { ToolDefinition } from '../../services/toolCatalog'
import { ToolIcon } from '../ToolIcon'

import { Rail, ToolButton } from './ToolRail.styles'

export const ToolRail = observer(() => {
  const canvasUiStore = useCanvasUiStore()

  const { activeTool, setActiveTool } = canvasUiStore

  const renderTool = (tool: ToolDefinition) => {
    const isActive = tool.id === activeTool

    return (
      <ToolButton
        key={tool.id}
        type="button"
        $active={isActive}
        aria-label={tool.label}
        aria-pressed={isActive}
        title={`${tool.label} (${tool.shortcut})`}
        onClick={() => setActiveTool(tool.id)}
      >
        <ToolIcon tool={tool.id} />
      </ToolButton>
    )
  }

  const renderTools = () => toolCatalog.map(renderTool)

  return <Rail aria-label="Tools">{renderTools()}</Rail>
})
