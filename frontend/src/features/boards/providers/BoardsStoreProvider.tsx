import { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'

import { BoardsStore } from '../store/BoardsStore'

const BoardsStoreContext = createContext<BoardsStore | null>(null)

type BoardsStoreProviderProps = {
  children: ReactNode
}

export const BoardsStoreProvider = (props: BoardsStoreProviderProps) => {
  const { children } = props

  const [store] = useState(() => new BoardsStore())

  return <BoardsStoreContext.Provider value={store}>{children}</BoardsStoreContext.Provider>
}

export const useBoardsStore = () => {
  const store = useContext(BoardsStoreContext)

  if (!store) {
    throw new Error('useBoardsStore must be used inside BoardsStoreProvider')
  }

  return store
}
