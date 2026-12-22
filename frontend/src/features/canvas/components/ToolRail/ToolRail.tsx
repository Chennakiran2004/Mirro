import { observer } from 'mobx-react-lite'

import { useBoardSession } from '../../providers/BoardSessionProvider'
import { toolCatalog } from '../../services/toolCatalog'
import type { ToolDefinition } from '../../services/toolCatalog'
import { ToolIcon } from '../ToolIcon'

import { Rail, ToolButton } from './ToolRail.styles'

export const ToolRail = observer(() => {
  const session = useBoardSession()

  const { activeTool, setActiveTool } = session.ui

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

  if (!session.canEdit) {
    return null
  }

  return <Rail aria-label="Tools">{renderTools()}</Rail>
})
