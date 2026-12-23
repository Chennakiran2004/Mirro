import { redis } from '../../shared/cache/redis'
import { prisma } from '../../shared/db/prisma'

export type StoredInvite = {
  role: string
  token: string
  invitedBy: string
  createdAt: number
}

const inviteLifetimeSeconds = 60 * 60 * 24 * 30

const keyFor = (boardId: string) => `mirro:invites:${boardId}`

const parse = (value: string): StoredInvite | null => {
  try {
    return JSON.parse(value) as StoredInvite
  } catch {
    return null
  }
}

export const invitesRepository = {
  async save(boardId: string, email: string, invite: StoredInvite) {
    await redis.hset(keyFor(boardId), email, JSON.stringify(invite))
    await redis.expire(keyFor(boardId), inviteLifetimeSeconds)
  },

  async list(boardId: string) {
    const entries = await redis.hgetall(keyFor(boardId))

    return Object.entries(entries).flatMap(([email, value]) => {
      const invite = parse(value)

      return invite ? [{ email, ...invite }] : []
    })
  },

  async remove(boardId: string, email: string) {
    const removed = await redis.hdel(keyFor(boardId), email)

    return removed > 0
  },

  findUser(userId: string) {
    return prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true },
    })
  },

  findUserByEmail(email: string) {
    return prisma.user.findUnique({ where: { email }, select: { id: true } })
  },

  findBoard(boardId: string) {
    return prisma.board.findUnique({
      where: { id: boardId },
      select: { id: true, name: true, ownerId: true },
    })
  },

  addMember(boardId: string, userId: string, role: 'EDITOR' | 'COMMENTER' | 'VIEWER') {
    return prisma.boardMember.upsert({
      where: { boardId_userId: { boardId, userId } },
      create: { boardId, userId, role },
      update: { role },
    })
  },
}
