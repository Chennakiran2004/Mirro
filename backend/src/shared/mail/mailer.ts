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

export type MailProvider = 'gmail' | 'resend' | 'none'

type MailSettings = Pick<typeof env, 'GMAIL_USER' | 'GMAIL_APP_PASSWORD' | 'RESEND_API_KEY'>

const resendEndpoint = 'https://api.resend.com/emails'

const timeoutMs = 8000

export const pickProvider = (settings: MailSettings): MailProvider => {
  if (settings.GMAIL_USER !== '' && settings.GMAIL_APP_PASSWORD !== '') {
    return 'gmail'
  }

  return settings.RESEND_API_KEY !== '' ? 'resend' : 'none'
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
      await (provider === 'gmail' ? sendWithGmail(message) : sendWithResend(message))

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
