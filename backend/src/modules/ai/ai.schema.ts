import { z } from 'zod'

export const clusterRequestSchema = z.object({
  objectIds: z.array(z.string().min(1)).min(2).max(200),
})

export const diagramRequestSchema = z.object({
  prompt: z.string().trim().min(3).max(1000),
  origin: z.object({ x: z.number(), y: z.number() }).default({ x: 0, y: 0 }),
})

export const clusterResultSchema = z.object({
  clusters: z
    .array(
      z.object({
        label: z.string().min(1).max(60),
        noteIds: z.array(z.string().min(1)).min(1),
      }),
    )
    .min(1),
})

export const diagramShapes = [
  'rect',
  'ellipse',
  'rounded',
  'diamond',
  'cylinder',
  'parallelogram',
  'hexagon',
  'document',
] as const

export type DiagramShape = (typeof diagramShapes)[number]

export const diagramResultSchema = z.object({
  nodes: z
    .array(
      z.object({
        key: z.string().min(1),
        label: z.string().min(1).max(60),
        shape: z.enum(diagramShapes),
      }),
    )
    .min(1)
    .max(12),
  edges: z.array(z.object({ source: z.string().min(1), target: z.string().min(1) })),
})

export const summaryResultSchema = z.object({
  summary: z.string().min(1),
  discussionPoints: z.array(z.string()),
  decisions: z.array(z.string()),
  openQuestions: z.array(z.string()),
  actionItems: z.array(z.string()),
  nextSteps: z.array(z.string()),
})

export type ClusterRequest = z.infer<typeof clusterRequestSchema>

export type DiagramRequest = z.infer<typeof diagramRequestSchema>

export type ClusterResult = z.infer<typeof clusterResultSchema>

export type DiagramResult = z.infer<typeof diagramResultSchema>

export type SummaryResult = z.infer<typeof summaryResultSchema>

export type MovedObject = {
  id: string
  x: number
  y: number
}

export type UndoData = {
  moved: MovedObject[]
}
