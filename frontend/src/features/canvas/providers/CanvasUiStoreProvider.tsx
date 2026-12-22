import { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'

import { CanvasUiStore } from '../store/CanvasUiStore'

const CanvasUiStoreContext = createContext<CanvasUiStore | null>(null)

type CanvasUiStoreProviderProps = {
  children: ReactNode
}

export const CanvasUiStoreProvider = (props: CanvasUiStoreProviderProps) => {
  const { children } = props

  const [store] = useState(() => new CanvasUiStore())

  return <CanvasUiStoreContext.Provider value={store}>{children}</CanvasUiStoreContext.Provider>
}

export const useCanvasUiStore = () => {
  const store = useContext(CanvasUiStoreContext)

  if (!store) {
    throw new Error('useCanvasUiStore must be used inside CanvasUiStoreProvider')
  }

  return store
}
