export const toolIds = ['select', 'sticky', 'shape', 'icon', 'text', 'connector', 'frame'] as const

export type ToolId = (typeof toolIds)[number]

export type ToolDefinition = {
  id: ToolId
  label: string
  shortcut: string
}

export const toolCatalog: ToolDefinition[] = [
  { id: 'select', label: 'Select', shortcut: 'V' },
  { id: 'sticky', label: 'Sticky note', shortcut: 'S' },
  { id: 'shape', label: 'Shapes', shortcut: 'R' },
  { id: 'icon', label: 'Icons', shortcut: 'I' },
  { id: 'text', label: 'Text', shortcut: 'T' },
  { id: 'connector', label: 'Connector', shortcut: 'C' },
  { id: 'frame', label: 'Frame', shortcut: 'F' },
]

export const zoomLimits = {
  min: 0.1,
  max: 4,
  step: 0.1,
} as const

export const findToolByShortcut = (key: string) => {
  const shortcut = key.toUpperCase()

  return toolCatalog.find((tool) => tool.shortcut === shortcut)
}
