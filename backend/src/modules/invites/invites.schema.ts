import { z } from 'zod'

export const inviteRoles = ['EDITOR', 'COMMENTER', 'VIEWER'] as const

export type InviteRole = (typeof inviteRoles)[number]

export const createInviteSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
  role: z.enum(inviteRoles),
})

export const acceptInviteSchema = z.object({
  token: z.string().min(16).max(128),
})

export type CreateInviteInput = z.infer<typeof createInviteSchema>

export type AcceptInviteInput = z.infer<typeof acceptInviteSchema>
