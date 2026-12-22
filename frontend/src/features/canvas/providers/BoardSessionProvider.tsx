import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'

import { getGuestId } from '@/shared/lib/guestIdentity'

import { BoardSession } from '../store/BoardSession'

const BoardSessionContext = createContext<BoardSession | null>(null)

const realtimeUrl = import.meta.env.VITE_REALTIME_URL ?? 'ws://localhost:1234'

type BoardSessionProviderProps = {
  boardId: string
  children: ReactNode
}

export const BoardSessionProvider = (props: BoardSessionProviderProps) => {
  const { boardId, children } = props

  const [session, setSession] = useState<BoardSession | null>(null)

  useEffect(() => {
    const created = new BoardSession({ boardId, userId: getGuestId(), realtimeUrl })

    setSession(created)

    return () => {
      setSession(null)
      created.dispose()
    }
  }, [boardId])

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
