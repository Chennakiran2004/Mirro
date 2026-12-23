import 'dotenv/config'

import { z } from 'zod'

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  REALTIME_PORT: z.coerce.number().int().positive().default(1234),
  DATABASE_URL: z.string().min(1),
  REDIS_URL: z.string().min(1),
  JWT_SECRET: z.string().min(16),
  JWT_EXPIRES_IN_DAYS: z.coerce.number().int().positive().default(7),
  DEMO_BOARD_ID: z.string().min(1).default('demo'),
  AI_SERVICE_URL: z.string().min(1).default('http://localhost:8100'),
  AI_REQUEST_TIMEOUT_MS: z.coerce.number().int().min(1000).default(60000),
  AI_INTERNAL_KEY: z.string().min(8).default('dev-internal-key'),
  UPLOADS_DIR: z.string().min(1).default('./uploads'),
  IMAGE_STORAGE: z.enum(['disk', 'database']).default('disk'),
  CORS_ORIGIN: z.string().min(1).default('http://localhost:5173'),
  APP_URL: z.string().url().optional(),
  RESEND_API_KEY: z.string().default(''),
  MAIL_SCRIPT_URL: z.string().default(''),
  MAIL_SCRIPT_KEY: z.string().default(''),
  GMAIL_USER: z.string().default(''),
  GMAIL_APP_PASSWORD: z.string().default(''),
  MAIL_FROM: z.string().min(3).default('Mirro <onboarding@resend.dev>'),
})

const parsed = envSchema.safeParse(process.env)

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
    .join('\n')

  throw new Error(`Invalid environment configuration\n${details}`)
}

const firstOrigin = parsed.data.CORS_ORIGIN.split(',')[0]?.trim() ?? 'http://localhost:5173'

export const env = {
  ...parsed.data,
  APP_URL: (parsed.data.APP_URL ?? firstOrigin).replace(/\/$/, ''),
}

export type Env = typeof env
