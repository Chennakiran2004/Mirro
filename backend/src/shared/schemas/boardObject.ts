import { z } from 'zod'

export const objectTypes = [
  'sticky',
  'rect',
  'ellipse',
  'shape',
  'icon',
  'text',
  'connector',
  'frame',
  'image',
  'stroke',
  'wire',
] as const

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

export const wireKinds = [
  'button',
  'input',
  'checkbox',
  'toggle',
  'dropdown',
  'tabs',
  'card',
  'navbar',
  'image',
  'avatar',
  'browser',
  'phone',
] as const

export const maxStrokeValues = 8000

export const objectTypeSchema = z.enum(objectTypes)

export const shapeKindSchema = z.enum(shapeKinds)

export const anchorSchema = z.enum(['top', 'right', 'bottom', 'left', 'center'])

export const objectStyleSchema = z.object({
  fill: z.string().optional(),
  stroke: z.string().optional(),
  fontSize: z.number().positive().optional(),
  textAlign: z.enum(['left', 'center', 'right']).optional(),
  strokeWidth: z.number().positive().max(64).optional(),
  opacity: z.number().min(0).max(1).optional(),
  color: z.string().max(32).optional(),
})

export const connectorEndSchema = z.object({
  objectId: z.string().min(1),
  anchor: anchorSchema,
})

export const boardObjectSchema = z.object({
  id: z.string().min(1),
  type: objectTypeSchema,
  shape: shapeKindSchema.optional(),
  icon: z.string().min(1).max(60).optional(),
  routing: z.enum(['straight', 'elbow', 'curved']).optional(),
  arrows: z.enum(['end', 'both', 'start', 'none']).optional(),
  src: z.string().min(1).max(300).optional(),
  points: z.array(z.number()).max(maxStrokeValues).optional(),
  wire: z.enum(wireKinds).optional(),
  parentId: z.string().min(1).max(80).optional(),
  mindSide: z.enum(['right', 'left', 'top', 'bottom']).optional(),
  collapsed: z.boolean().optional(),
  crop: z.array(z.number().min(0).max(1)).length(4).optional(),
  x: z.number(),
  y: z.number(),
  w: z.number().nonnegative(),
  h: z.number().nonnegative(),
  text: z.string().default(''),
  style: objectStyleSchema.default({}),
  z: z.string().min(1),
  from: connectorEndSchema.optional(),
  to: connectorEndSchema.optional(),
  aiOpId: z.string().optional(),
  createdBy: z.string().min(1),
  createdAt: z.number().int(),
  updatedBy: z.string().min(1),
  updatedAt: z.number().int(),
})

export const createBoardObjectSchema = boardObjectSchema
  .omit({
    id: true,
    z: true,
    createdBy: true,
    createdAt: true,
    updatedBy: true,
    updatedAt: true,
  })
  .extend({
    w: z.number().nonnegative().default(200),
    h: z.number().nonnegative().default(120),
  })

export const updateBoardObjectSchema = createBoardObjectSchema.partial().omit({ type: true })

export type ObjectType = z.infer<typeof objectTypeSchema>

export type ShapeKind = z.infer<typeof shapeKindSchema>

export type Anchor = z.infer<typeof anchorSchema>

export type ObjectStyle = z.infer<typeof objectStyleSchema>

export type ConnectorEnd = z.infer<typeof connectorEndSchema>

export type BoardObject = z.infer<typeof boardObjectSchema>

export type CreateBoardObjectInput = z.infer<typeof createBoardObjectSchema>

export type UpdateBoardObjectInput = z.infer<typeof updateBoardObjectSchema>
