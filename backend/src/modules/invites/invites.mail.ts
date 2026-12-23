import type { MailMessage } from '../../shared/mail/mailer'

type InviteMail = {
  to: string
  inviterName: string
  boardName: string
  roleLabel: string
  link: string
  needsAccount: boolean
}

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export const roleLabels: Record<string, string> = {
  EDITOR: 'edit',
  COMMENTER: 'comment on',
  VIEWER: 'view',
}

export const buildInviteMail = (mail: InviteMail): MailMessage => {
  const inviter = escapeHtml(mail.inviterName)
  const board = escapeHtml(mail.boardName)
  const nextStep = mail.needsAccount
    ? 'Open the board and create a free account with this email address to get access.'
    : 'Open the board to get started.'

  return {
    to: mail.to,
    subject: `${mail.inviterName} invited you to "${mail.boardName}" on Mirro`,
    text: `${mail.inviterName} invited you to ${mail.roleLabel} the board "${mail.boardName}" on Mirro.\n\n${nextStep}\n\n${mail.link}\n`,
    html: [
      '<div style="font-family:Arial,Helvetica,sans-serif;max-width:520px;margin:0 auto;padding:32px 24px;color:#111111">',
      '<div style="display:inline-block;width:40px;height:40px;line-height:40px;text-align:center;background:#FF5A1F;border-radius:8px;font-weight:700;font-size:20px">M</div>',
      `<h1 style="font-size:22px;margin:24px 0 12px">${inviter} invited you to a board</h1>`,
      `<p style="font-size:16px;line-height:1.5;margin:0 0 8px">You can ${mail.roleLabel} <strong>${board}</strong> on Mirro, a shared whiteboard.</p>`,
      `<p style="font-size:16px;line-height:1.5;margin:0 0 24px">${nextStep}</p>`,
      `<a href="${escapeHtml(mail.link)}" style="display:inline-block;background:#FF5A1F;color:#111111;font-weight:700;font-size:16px;text-decoration:none;padding:12px 22px;border:2px solid #111111;border-radius:6px">Open the board</a>`,
      `<p style="font-size:13px;line-height:1.5;color:#555555;margin:28px 0 0">If the button does not work, copy this link:<br>${escapeHtml(mail.link)}</p>`,
      '</div>',
    ].join(''),
  }
}
