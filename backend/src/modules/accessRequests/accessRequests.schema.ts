import { z } from 'zod'

export const createRequestSchema = z.object({
  message: z.string().trim().max(200).default(''),
})

export const approveRequestSchema = z.object({
  role: z.enum(['EDITOR', 'COMMENTER', 'VIEWER']),
})

export type CreateRequestInput = z.infer<typeof createRequestSchema>

export type ApproveRequestInput = z.infer<typeof approveRequestSchema>
