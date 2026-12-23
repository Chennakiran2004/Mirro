import { observer } from 'mobx-react-lite'
import { useEffect, useRef } from 'react'
import type { ChangeEvent } from 'react'

import { useBoardSession } from '../../providers/BoardSessionProvider'
import { imageService } from '../../services/imageService'
import { getShape } from '../../services/shapeCatalog'
import { toolCatalog } from '../../services/toolCatalog'
import type { ToolDefinition } from '../../services/toolCatalog'
import { IconPicker } from '../IconPicker'
import { PenPicker } from '../PenPicker'
import { ShapePicker } from '../ShapePicker'
import { ToolIcon } from '../ToolIcon'
import { WirePicker } from '../WirePicker'

import { FileInput, Rail, Shortcut, ToolButton, ToolSlot, Tooltip } from './ToolRail.styles'

const pickerTools = ['shape', 'icon', 'pen', 'wire']

export const ToolRail = observer(() => {
  const session = useBoardSession()

  const fileInputRef = useRef<HTMLInputElement>(null)

  const {
    activeTool,
    activeShape,
    activeIcon,
    isShapePickerOpen,
    isIconPickerOpen,
    isPenPickerOpen,
    activeWire,
    isWirePickerOpen,
    setActiveTool,
    toggleShapePicker,
    toggleIconPicker,
    togglePenPicker,
    toggleWirePicker,
    pickWire,
    pickShape,
    pickIcon,
  } = session.ui

  useEffect(() => {
    if (activeTool === 'image') {
      fileInputRef.current?.click()
      setActiveTool('select')
    }
  }, [activeTool, setActiveTool])

  const describe = (tool: ToolDefinition) =>
    tool.id === 'shape' ? `${tool.label}: ${getShape(activeShape).label}` : tool.label

  const handleClick = (tool: ToolDefinition) => {
    if (tool.id === 'shape') {
      toggleShapePicker()

      return
    }

    if (tool.id === 'icon') {
      toggleIconPicker()

      return
    }

    if (tool.id === 'pen') {
      togglePenPicker()

      return
    }

    if (tool.id === 'wire') {
      toggleWirePicker()

      return
    }

    setActiveTool(tool.id)
  }

  const handleFilePicked = (event: ChangeEvent<HTMLInputElement>) => {
    const [file] = event.target.files ?? []

    event.target.value = ''

    if (file) {
      void session.addImage(file)
    }
  }

  const isPickerOpen = (tool: ToolDefinition) =>
    (tool.id === 'shape' && isShapePickerOpen) ||
    (tool.id === 'icon' && isIconPickerOpen) ||
    (tool.id === 'pen' && isPenPickerOpen) ||
    (tool.id === 'wire' && isWirePickerOpen)

  const renderPicker = (tool: ToolDefinition) => {
    if (tool.id === 'shape' && isShapePickerOpen) {
      return <ShapePicker activeKind={activeShape} onPick={pickShape} />
    }

    if (tool.id === 'icon' && isIconPickerOpen) {
      return <IconPicker activeName={activeIcon} onPick={pickIcon} />
    }

    if (tool.id === 'pen' && isPenPickerOpen) {
      return <PenPicker />
    }

    if (tool.id === 'wire' && isWirePickerOpen) {
      return <WirePicker activeKind={activeWire} onPick={pickWire} />
    }

    return null
  }

  const renderTool = (tool: ToolDefinition) => {
    const isActive = tool.id === activeTool

    return (
      <ToolSlot key={tool.id} $showTooltip={!isPickerOpen(tool)}>
        <ToolButton
          type="button"
          $active={isActive}
          aria-label={describe(tool)}
          aria-pressed={isActive}
          aria-expanded={pickerTools.includes(tool.id) ? isPickerOpen(tool) : undefined}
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

  return (
    <Rail aria-label="Tools">
      {renderTools()}
      <FileInput
        ref={fileInputRef}
        type="file"
        aria-label="Choose an image"
        accept={imageService.acceptAttribute}
        onChange={handleFilePicked}
      />
    </Rail>
  )
})
