export type BoardRole = 'OWNER' | 'EDITOR' | 'COMMENTER' | 'VIEWER'

const roleRank: Record<BoardRole, number> = {
  VIEWER: 1,
  COMMENTER: 2,
  EDITOR: 3,
  OWNER: 4,
}

export const hasRole = (role: BoardRole, minimum: BoardRole) => roleRank[role] >= roleRank[minimum]

export const roleLabels: Record<BoardRole, string> = {
  OWNER: 'Owner',
  EDITOR: 'Editor',
  COMMENTER: 'Commenter',
  VIEWER: 'Viewer',
}

export const assignableRoles: BoardRole[] = ['EDITOR', 'COMMENTER', 'VIEWER']
