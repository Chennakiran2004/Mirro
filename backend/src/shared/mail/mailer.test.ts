import { describe, expect, it } from 'vitest'

import { parseScriptReply, pickProvider } from './mailer'

const none = {
  MAIL_SCRIPT_URL: '',
  MAIL_SCRIPT_KEY: '',
  GMAIL_USER: '',
  GMAIL_APP_PASSWORD: '',
  RESEND_API_KEY: '',
}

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
        ...none,
        GMAIL_USER: 'me@gmail.com',
        GMAIL_APP_PASSWORD: 'abcd',
        RESEND_API_KEY: 're_1',
      }),
    ).toBe('gmail')
  })

  it('prefers the mail script when its address and key are both set', () => {
    const script = { MAIL_SCRIPT_URL: 'https://script.google.com/x/exec', MAIL_SCRIPT_KEY: 'k' }

    expect(pickProvider({ ...none, MAIL_SCRIPT_URL: script.MAIL_SCRIPT_URL })).toBe('none')
    expect(
      pickProvider({ ...none, ...script, GMAIL_USER: 'me@gmail.com', GMAIL_APP_PASSWORD: 'abcd' }),
    ).toBe('script')
  })
})

describe('parseScriptReply', () => {
  it('accepts only an explicit ok', () => {
    expect(parseScriptReply('{"ok":true}')).toEqual({ ok: true, error: undefined })
    expect(parseScriptReply('{"ok":false,"error":"wrong key"}')).toEqual({
      ok: false,
      error: 'wrong key',
    })
    expect(parseScriptReply('<html>Sign in</html>')).toEqual({ ok: false })
  })
})
