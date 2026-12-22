import { guestEmailDomain } from '../../shared/auth/guests'
import { prisma } from '../../shared/db/prisma'

type NewUser = {
  email: string
  name: string
  passwordHash: string
  cursorColor: string
}

type ProfileChanges = {
  name?: string
  cursorColor?: string
}

type AccountDetails = {
  email: string
  name: string
  passwordHash: string
}

export const authRepository = {
  findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } })
  },

  findById(id: string) {
    return prisma.user.findUnique({ where: { id } })
  },

  create(user: NewUser) {
    return prisma.user.create({ data: user })
  },

  updateProfile(id: string, changes: ProfileChanges) {
    return prisma.user.update({ where: { id }, data: changes })
  },

  convertGuest(id: string, account: AccountDetails) {
    return prisma.user.update({ where: { id }, data: account })
  },

  mergeGuest(guestId: string, userId: string) {
    return prisma.$transaction([
      prisma.boardMember.deleteMany({ where: { userId, board: { ownerId: guestId } } }),
      prisma.board.updateMany({ where: { ownerId: guestId }, data: { ownerId: userId } }),
      prisma.comment.updateMany({ where: { authorId: guestId }, data: { authorId: userId } }),
      prisma.boardVersion.updateMany({ where: { authorId: guestId }, data: { authorId: userId } }),
      prisma.aIJob.updateMany({ where: { requestedBy: guestId }, data: { requestedBy: userId } }),
      prisma.user.delete({ where: { id: guestId } }),
    ])
  },

  deleteGuestsCreatedBefore(cutoff: Date) {
    return prisma.user.deleteMany({
      where: { email: { endsWith: `@${guestEmailDomain}` }, createdAt: { lt: cutoff } },
    })
  },
}
