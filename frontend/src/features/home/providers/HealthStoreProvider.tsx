import { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'

import { HealthStore } from '../store/HealthStore'

const HealthStoreContext = createContext<HealthStore | null>(null)

type HealthStoreProviderProps = {
  children: ReactNode
}

export const HealthStoreProvider = (props: HealthStoreProviderProps) => {
  const { children } = props

  const [store] = useState(() => new HealthStore())

  return <HealthStoreContext.Provider value={store}>{children}</HealthStoreContext.Provider>
}

export const useHealthStore = () => {
  const store = useContext(HealthStoreContext)

  if (!store) {
    throw new Error('useHealthStore must be used inside HealthStoreProvider')
  }

  return store
}
