import { observer } from 'mobx-react-lite'

import { useBoardSession } from '../../providers/BoardSessionProvider'
import { getShape } from '../../services/shapeCatalog'
import { toolCatalog } from '../../services/toolCatalog'
import type { ToolDefinition } from '../../services/toolCatalog'
import { ShapePicker } from '../ShapePicker'
import { ToolIcon } from '../ToolIcon'

import { Rail, Shortcut, ToolButton, ToolSlot, Tooltip } from './ToolRail.styles'

export const ToolRail = observer(() => {
  const session = useBoardSession()

  const {
    activeTool,
    activeShape,
    isShapePickerOpen,
    setActiveTool,
    toggleShapePicker,
    pickShape,
  } = session.ui

  const describe = (tool: ToolDefinition) =>
    tool.id === 'shape' ? `${tool.label}: ${getShape(activeShape).label}` : tool.label

  const handleClick = (tool: ToolDefinition) => {
    if (tool.id === 'shape') {
      toggleShapePicker()

      return
    }

    setActiveTool(tool.id)
  }

  const renderPicker = (tool: ToolDefinition) => {
    if (tool.id !== 'shape' || !isShapePickerOpen) {
      return null
    }

    return <ShapePicker activeKind={activeShape} onPick={pickShape} />
  }

  const renderTool = (tool: ToolDefinition) => {
    const isActive = tool.id === activeTool

    return (
      <ToolSlot key={tool.id} $showTooltip={!(tool.id === 'shape' && isShapePickerOpen)}>
        <ToolButton
          type="button"
          $active={isActive}
          aria-label={describe(tool)}
          aria-pressed={isActive}
          aria-expanded={tool.id === 'shape' ? isShapePickerOpen : undefined}
          onClick={() => handleClick(tool)}
        >
          <ToolIcon tool={tool.id} />
        </ToolButton>
        <Tooltip role="tooltip">
          {describe(tool)}
          <Shortcut>{tool.shortcut}</Shortcut>
        </Tooltip>
        {renderPicker(tool)}
      </ToolSlot>
    )
  }

  const renderTools = () => toolCatalog.map(renderTool)

  if (!session.canEdit) {
    return null
  }

  return <Rail aria-label="Tools">{renderTools()}</Rail>
})
