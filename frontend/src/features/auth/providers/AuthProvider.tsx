import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'

import { AuthStore } from '../store/AuthStore'

const AuthStoreContext = createContext<AuthStore | null>(null)

type AuthProviderProps = {
  children: ReactNode
}

export const AuthProvider = (props: AuthProviderProps) => {
  const { children } = props

  const [store] = useState(() => new AuthStore())

  useEffect(() => {
    void store.restore()
  }, [store])

  return <AuthStoreContext.Provider value={store}>{children}</AuthStoreContext.Provider>
}

export const useAuthStore = () => {
  const store = useContext(AuthStoreContext)

  if (!store) {
    throw new Error('useAuthStore must be used inside AuthProvider')
  }

  return store
}
