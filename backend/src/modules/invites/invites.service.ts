import { randomBytes } from 'node:crypto'

import { env } from '../../config/env'
import { boardEvents } from '../../realtime/boardEvents'
import { boardWriter } from '../../realtime/boardWriter'
import { AppError } from '../../shared/errors/AppError'
import { mailer } from '../../shared/mail/mailer'

import { buildInviteMail, roleLabels } from './invites.mail'
import { invitesRepository } from './invites.repository'
import type { StoredInvite } from './invites.repository'
import type { CreateInviteInput, InviteRole } from './invites.schema'

const tokenBytes = 24

const buildLink = (boardId: string, token: string) =>
  `${env.APP_URL}/board/${boardId}?invite=${token}`

const toInvite = (boardId: string, invite: StoredInvite & { email: string }) => ({
  email: invite.email,
  role: invite.role,
  createdAt: invite.createdAt,
  link: buildLink(boardId, invite.token),
})

const requireBoard = async (boardId: string) => {
  const board = await invitesRepository.findBoard(boardId)

  if (!board) {
    throw AppError.notFound('Board not found')
  }

  return board
}

export const invitesService = {
  async create(boardId: string, inviterId: string, input: CreateInviteInput) {
    const [board, inviter, existingUser] = await Promise.all([
      requireBoard(boardId),
      invitesRepository.findUser(inviterId),
      invitesRepository.findUserByEmail(input.email),
    ])

    if (existingUser) {
      throw AppError.conflict('This person already has an account. Invite them again to add them.')
    }

    const invite: StoredInvite = {
      role: input.role,
      token: randomBytes(tokenBytes).toString('base64url'),
      invitedBy: inviterId,
      createdAt: Date.now(),
    }

    await invitesRepository.save(boardId, input.email, invite)

    const result = await mailer.send(
      buildInviteMail({
        to: input.email,
        inviterName: inviter?.name ?? 'A teammate',
        boardName: board.name,
        roleLabel: roleLabels[input.role] ?? 'view',
        link: buildLink(boardId, invite.token),
        needsAccount: true,
      }),
    )

    return {
      ...toInvite(boardId, { ...invite, email: input.email }),
      emailSent: result.sent,
      emailProblem: result.sent ? null : result.reason,
    }
  },

  async list(boardId: string) {
    const invites = await invitesRepository.list(boardId)

    return invites
      .sort((a, b) => a.createdAt - b.createdAt)
      .map((invite) => toInvite(boardId, invite))
  },

  async cancel(boardId: string, email: string) {
    const removed = await invitesRepository.remove(boardId, email.toLowerCase())

    if (!removed) {
      throw AppError.notFound('Invite not found')
    }
  },

  async accept(boardId: string, userId: string, token: string) {
    const [invites, user] = await Promise.all([
      invitesRepository.list(boardId),
      invitesRepository.findUser(userId),
    ])
    const invite = invites.find((candidate) => candidate.token === token)

    if (!invite || !user) {
      throw AppError.notFound('This invite is no longer valid')
    }

    if (invite.email !== user.email.toLowerCase()) {
      throw AppError.forbidden(`This invite was sent to ${invite.email}. Sign in with that email.`)
    }

    await invitesRepository.addMember(boardId, userId, invite.role as InviteRole)
    await invitesRepository.remove(boardId, invite.email)

    boardWriter.notify(boardId, boardEvents.accessChanged)

    return { role: invite.role }
  },

  async notifyAdded(boardId: string, inviterId: string, email: string, role: string) {
    const [board, inviter] = await Promise.all([
      invitesRepository.findBoard(boardId),
      invitesRepository.findUser(inviterId),
    ])

    if (!board) {
      return false
    }

    const result = await mailer.send(
      buildInviteMail({
        to: email,
        inviterName: inviter?.name ?? 'A teammate',
        boardName: board.name,
        roleLabel: roleLabels[role] ?? 'view',
        link: `${env.APP_URL}/board/${boardId}`,
        needsAccount: false,
      }),
    )

    return result.sent
  },
}
