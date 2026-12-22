import { z } from 'zod'

import { isGuestEmail } from '../../shared/auth/guests'

const cursorColorPattern = /^#[0-9a-fA-F]{6}$/

export const registerSchema = z.object({
  email: z
    .email()
    .trim()
    .toLowerCase()
    .refine((email) => !isGuestEmail(email), { message: 'This email cannot be used' }),
  name: z.string().trim().min(1).max(40),
  password: z.string().min(8).max(100),
})

export const loginSchema = z.object({
  email: z.email().trim().toLowerCase(),
  password: z.string().min(1),
})

export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(1).max(40).optional(),
    cursorColor: z.string().regex(cursorColorPattern).optional(),
  })
  .refine((value) => value.name !== undefined || value.cursorColor !== undefined, {
    message: 'Provide a name or a cursor colour',
  })

export type RegisterInput = z.infer<typeof registerSchema>

export type LoginInput = z.infer<typeof loginSchema>

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>
