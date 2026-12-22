import { randomBytes } from 'node:crypto'

import { env } from '../config/env'
import { hashPassword } from '../shared/auth/passwords'
import { prisma } from '../shared/db/prisma'

const demoOwnerEmail = 'demo-owner@mirro.local'

export const ensureDemoBoard = async () => {
  const existing = await prisma.board.findUnique({ where: { id: env.DEMO_BOARD_ID } })

  if (existing) {
    return
  }

  const owner = await prisma.user.upsert({
    where: { email: demoOwnerEmail },
    update: {},
    create: {
      email: demoOwnerEmail,
      name: 'Mirro',
      passwordHash: await hashPassword(randomBytes(32).toString('hex')),
    },
  })

  await prisma.board.create({
    data: { id: env.DEMO_BOARD_ID, name: 'Demo board', ownerId: owner.id },
  })
}
