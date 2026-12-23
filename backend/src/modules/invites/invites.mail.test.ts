import { describe, expect, it } from 'vitest'

import { buildInviteMail } from './invites.mail'

describe('buildInviteMail', () => {
  const mail = buildInviteMail({
    to: 'ravi@example.com',
    inviterName: 'Asha <b>',
    boardName: 'Q1 & Q2 "plan"',
    roleLabel: 'edit',
    link: 'http://localhost:5173/board/abc?invite=token&x=1',
    needsAccount: true,
  })

  it('names the inviter and the board in the subject', () => {
    expect(mail.subject).toBe('Asha <b> invited you to "Q1 & Q2 "plan"" on Mirro')
    expect(mail.to).toBe('ravi@example.com')
  })

  it('escapes names and the link in the html and keeps the plain link in the text', () => {
    expect(mail.html).toContain('Asha &lt;b&gt; invited you')
    expect(mail.html).toContain('Q1 &amp; Q2 &quot;plan&quot;')
    expect(mail.html).toContain('href="http://localhost:5173/board/abc?invite=token&amp;x=1"')
    expect(mail.text).toContain('http://localhost:5173/board/abc?invite=token&x=1')
    expect(mail.text).toContain('create a free account')
  })
})
