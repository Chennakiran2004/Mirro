import { describe, expect, it } from 'vitest'

import { pickProvider } from './mailer'

const none = { GMAIL_USER: '', GMAIL_APP_PASSWORD: '', RESEND_API_KEY: '' }

describe('pickProvider', () => {
  it('sends nothing until something is set', () => {
    expect(pickProvider(none)).toBe('none')
  })

  it('needs both the Gmail address and its app password', () => {
    expect(pickProvider({ ...none, GMAIL_USER: 'me@gmail.com' })).toBe('none')
    expect(pickProvider({ ...none, GMAIL_USER: 'me@gmail.com', GMAIL_APP_PASSWORD: 'abcd' })).toBe(
      'gmail',
    )
  })

  it('uses Resend when only its key is set, and prefers Gmail when both are', () => {
    expect(pickProvider({ ...none, RESEND_API_KEY: 're_1' })).toBe('resend')
    expect(
      pickProvider({
        GMAIL_USER: 'me@gmail.com',
        GMAIL_APP_PASSWORD: 'abcd',
        RESEND_API_KEY: 're_1',
      }),
    ).toBe('gmail')
  })
})
