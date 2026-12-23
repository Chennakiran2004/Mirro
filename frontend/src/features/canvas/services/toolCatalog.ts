import type { ObjectType } from '@/shared/types/boardObject'

export const toolIds = [
  'select',
  'sticky',
  'shape',
  'icon',
  'text',
  'connector',
  'frame',
  'pen',
  'image',
  'wire',
  'mindmap',
] as const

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
  { id: 'pen', label: 'Pen', shortcut: 'P' },
  { id: 'image', label: 'Image', shortcut: 'U' },
  { id: 'wire', label: 'Wireframe kit', shortcut: 'W' },
  { id: 'mindmap', label: 'Mind map', shortcut: 'M' },
]

export const placeableTools: Partial<Record<ToolId, ObjectType>> = {
  sticky: 'sticky',
  shape: 'shape',
  icon: 'icon',
  text: 'text',
  frame: 'frame',
  wire: 'wire',
}

export const zoomLimits = {
  min: 0.1,
  max: 4,
  step: 0.1,
} as const

export const findToolByShortcut = (key: string) => {
  const shortcut = key.toUpperCase()

  return toolCatalog.find((tool) => tool.shortcut === shortcut)
}
