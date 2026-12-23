import { redis } from '../../shared/cache/redis'
import { prisma } from '../../shared/db/prisma'

export type StoredRequest = {
  message: string
  createdAt: number
}

const requestLifetimeSeconds = 60 * 60 * 24 * 30

const keyFor = (boardId: string) => `mirro:access-requests:${boardId}`

const parse = (value: string): StoredRequest | null => {
  try {
    return JSON.parse(value) as StoredRequest
  } catch {
    return null
  }
}

export const accessRequestsRepository = {
  async save(boardId: string, userId: string, request: StoredRequest) {
    await redis.hset(keyFor(boardId), userId, JSON.stringify(request))
    await redis.expire(keyFor(boardId), requestLifetimeSeconds)
  },

  async find(boardId: string, userId: string) {
    const value = await redis.hget(keyFor(boardId), userId)

    return value ? parse(value) : null
  },

  async list(boardId: string) {
    const entries = await redis.hgetall(keyFor(boardId))

    return Object.entries(entries).flatMap(([userId, value]) => {
      const request = parse(value)

      return request ? [{ userId, ...request }] : []
    })
  },

  async remove(boardId: string, userId: string) {
    const removed = await redis.hdel(keyFor(boardId), userId)

    return removed > 0
  },

  count(boardId: string) {
    return redis.hlen(keyFor(boardId))
  },

  findUsers(userIds: string[]) {
    return prisma.user.findMany({
      where: { id: { in: userIds } },
      select: { id: true, name: true, email: true, cursorColor: true },
    })
  },
}
