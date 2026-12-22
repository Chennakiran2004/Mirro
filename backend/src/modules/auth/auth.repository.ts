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
}
