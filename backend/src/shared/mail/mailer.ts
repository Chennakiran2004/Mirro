import nodemailer from 'nodemailer'

import { env } from '../../config/env'
import { logger } from '../logger/logger'

export type MailMessage = {
  to: string
  subject: string
  html: string
  text: string
}

export type MailResult = { sent: true } | { sent: false; reason: 'not_configured' | 'rejected' }

export type MailProvider = 'script' | 'gmail' | 'resend' | 'none'

type MailSettings = Pick<
  typeof env,
  'MAIL_SCRIPT_URL' | 'MAIL_SCRIPT_KEY' | 'GMAIL_USER' | 'GMAIL_APP_PASSWORD' | 'RESEND_API_KEY'
>

const resendEndpoint = 'https://api.resend.com/emails'

const timeoutMs = 8000

const scriptTimeoutMs = 20000

export const pickProvider = (settings: MailSettings): MailProvider => {
  if (settings.MAIL_SCRIPT_URL !== '' && settings.MAIL_SCRIPT_KEY !== '') {
    return 'script'
  }

  if (settings.GMAIL_USER !== '' && settings.GMAIL_APP_PASSWORD !== '') {
    return 'gmail'
  }

  return settings.RESEND_API_KEY !== '' ? 'resend' : 'none'
}

export const parseScriptReply = (text: string): { ok: boolean; error?: string } => {
  try {
    const parsed = JSON.parse(text) as { ok?: unknown; error?: unknown }

    return {
      ok: parsed.ok === true,
      error: typeof parsed.error === 'string' ? parsed.error : undefined,
    }
  } catch {
    return { ok: false }
  }
}

const senders: Record<Exclude<MailProvider, 'none'>, (message: MailMessage) => Promise<void>> = {
  script: (message) => sendWithScript(message),
  gmail: (message) => sendWithGmail(message),
  resend: (message) => sendWithResend(message),
}

const sendWithGmail = async (message: MailMessage) => {
  const transport = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: { user: env.GMAIL_USER, pass: env.GMAIL_APP_PASSWORD.replace(/\s+/g, '') },
    connectionTimeout: timeoutMs,
    socketTimeout: timeoutMs,
  })

  await transport.sendMail({ from: `Mirro <${env.GMAIL_USER}>`, ...message })
}

const sendWithScript = async (message: MailMessage) => {
  const response = await fetch(env.MAIL_SCRIPT_URL, {
    method: 'POST',
    headers: { 'content-type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ key: env.MAIL_SCRIPT_KEY, ...message }),
    redirect: 'follow',
    signal: AbortSignal.timeout(scriptTimeoutMs),
  })
  const text = await response.text()
  const result = parseScriptReply(text)

  if (!response.ok || !result.ok) {
    throw new Error(
      `Mail script answered ${response.status}: ${result.error ?? text.slice(0, 200)}`,
    )
  }
}

const sendWithResend = async (message: MailMessage) => {
  const response = await fetch(resendEndpoint, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${env.RESEND_API_KEY}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({ from: env.MAIL_FROM, ...message }),
    signal: AbortSignal.timeout(timeoutMs),
  })

  if (!response.ok) {
    throw new Error(`Resend answered ${response.status}: ${await response.text()}`)
  }
}

export const mailer = {
  provider() {
    return pickProvider(env)
  },

  async send(message: MailMessage): Promise<MailResult> {
    const provider = mailer.provider()

    if (provider === 'none') {
      return { sent: false, reason: 'not_configured' }
    }

    try {
      await senders[provider](message)

      return { sent: true }
    } catch (error) {
      logger.warn(
        { provider, error: error instanceof Error ? error.message : error },
        'Email could not be sent',
      )

      return { sent: false, reason: 'rejected' }
    }
  },
}
