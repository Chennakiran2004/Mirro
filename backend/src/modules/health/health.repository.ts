import { redis } from '../../shared/cache/redis'
import { prisma } from '../../shared/db/prisma'

export const healthRepository = {
  async pingDatabase() {
    await prisma.$queryRaw`SELECT 1`
  },

  async pingRedis() {
    await redis.ping()
  },
}
