export const objectTypes = [
  'sticky',
  'rect',
  'ellipse',
  'shape',
  'icon',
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

export type ConnectorRouting = 'straight' | 'elbow' | 'curved'

export type ConnectorArrows = 'end' | 'both' | 'start' | 'none'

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
  icon?: string
  routing?: ConnectorRouting
  arrows?: ConnectorArrows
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
