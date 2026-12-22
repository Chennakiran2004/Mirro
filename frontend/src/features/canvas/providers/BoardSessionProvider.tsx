import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'

import { realtimeUrl } from '@/shared/lib/endpoints'
import type { BoardRole } from '@/shared/types/boardRole'

import { BoardSession } from '../store/BoardSession'
import type { BoardCredentials } from '../store/BoardSession'
import type { PresenceUser } from '../store/PresenceStore'

const BoardSessionContext = createContext<BoardSession | null>(null)

type BoardSessionProviderProps = {
  boardId: string
  boardName: string
  role: BoardRole
  user: PresenceUser
  credentials: BoardCredentials
  children: ReactNode
}

export const BoardSessionProvider = (props: BoardSessionProviderProps) => {
  const { boardId, boardName, role, user, credentials, children } = props

  const { accessToken, shareToken } = credentials

  const [session, setSession] = useState<BoardSession | null>(null)

  useEffect(() => {
    const created = new BoardSession({
      boardId,
      boardName,
      role,
      user: { id: user.id, name: user.name, color: user.color },
      credentials: { accessToken, shareToken },
      realtimeUrl,
    })

    setSession(created)

    return () => {
      setSession(null)
      created.dispose()
    }
  }, [boardId, boardName, role, user.id, user.name, user.color, accessToken, shareToken])

  if (!session) {
    return null
  }

  return <BoardSessionContext.Provider value={session}>{children}</BoardSessionContext.Provider>
}

export const useBoardSession = () => {
  const session = useContext(BoardSessionContext)

  if (!session) {
    throw new Error('useBoardSession must be used inside BoardSessionProvider')
  }

  return session
}
