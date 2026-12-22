export const objectTypes = ['sticky', 'rect', 'ellipse', 'text', 'connector', 'frame'] as const

export type ObjectType = (typeof objectTypes)[number]

export type Anchor = 'top' | 'right' | 'bottom' | 'left' | 'center'

export type ObjectStyle = {
  fill?: string
  stroke?: string
  fontSize?: number
}

export type ConnectorEnd = {
  objectId: string
  anchor: Anchor
}

export type BoardObject = {
  id: string
  type: ObjectType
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
