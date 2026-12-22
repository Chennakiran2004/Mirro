import { BoardRole } from '../../generated/prisma/enums'

const roleRank: Record<BoardRole, number> = {
  VIEWER: 1,
  COMMENTER: 2,
  EDITOR: 3,
  OWNER: 4,
}

export const hasRole = (role: BoardRole, minimum: BoardRole) => roleRank[role] >= roleRank[minimum]

export const highestRole = (roles: BoardRole[]): BoardRole | null => {
  const [first, ...rest] = roles

  if (!first) {
    return null
  }

  return rest.reduce((best, role) => (roleRank[role] > roleRank[best] ? role : best), first)
}

export const canEditCanvas = (role: BoardRole) => hasRole(role, BoardRole.EDITOR)

export { BoardRole }
