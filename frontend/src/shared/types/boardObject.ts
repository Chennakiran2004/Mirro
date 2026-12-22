export const objectTypes = [
  'sticky',
  'rect',
  'ellipse',
  'shape',
  'text',
  'connector',
  'frame',
] as const

export type ObjectType = (typeof objectTypes)[number]

export const shapeKinds = [
  'rectangle',
  'rounded',
  'pill',
  'ellipse',
  'diamond',
  'triangle',
  'parallelogram',
  'trapezoid',
  'hexagon',
  'cylinder',
  'document',
  'star',
] as const

export type ShapeKind = (typeof shapeKinds)[number]

export type Anchor = 'top' | 'right' | 'bottom' | 'left' | 'center'

export type TextAlign = 'left' | 'center' | 'right'

export type ObjectStyle = {
  fill?: string
  stroke?: string
  fontSize?: number
  textAlign?: TextAlign
}

export type ConnectorEnd = {
  objectId: string
  anchor: Anchor
}

export type BoardObject = {
  id: string
  type: ObjectType
  shape?: ShapeKind
  x: number
  y: number
  w: number
  h: number
  text: string
  style: ObjectStyle
  z: string
  from?: ConnectorEnd
  to?: ConnectorEnd
  aiOpId?: string
  createdBy: string
  createdAt: number
  updatedBy: string
  updatedAt: number
}
