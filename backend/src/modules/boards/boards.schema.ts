import { z } from 'zod'

const assignableRoles = ['EDITOR', 'COMMENTER', 'VIEWER'] as const

export const boardNameSchema = z.object({
  name: z.string().trim().min(1).max(80),
})

export const createBoardSchema = z.object({
  name: z.string().trim().max(80).optional(),
})

export const addMemberSchema = z.object({
  email: z.email().trim().toLowerCase(),
  role: z.enum(assignableRoles),
})

export const updateMemberSchema = z.object({
  role: z.enum(assignableRoles),
})

export const createShareLinkSchema = z.object({
  role: z.enum(assignableRoles).default('VIEWER'),
  expiresInDays: z.number().int().positive().max(365).optional(),
})

export type BoardNameInput = z.infer<typeof boardNameSchema>

export type CreateBoardInput = z.infer<typeof createBoardSchema>

export type AddMemberInput = z.infer<typeof addMemberSchema>

export type UpdateMemberInput = z.infer<typeof updateMemberSchema>

export type CreateShareLinkInput = z.infer<typeof createShareLinkSchema>
