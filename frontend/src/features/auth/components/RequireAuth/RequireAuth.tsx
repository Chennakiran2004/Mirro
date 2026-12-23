import { observer } from 'mobx-react-lite'
import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'

import { useAuthStore } from '../../providers/AuthProvider'

type RequireAuthProps = {
  children: ReactNode
}

export const RequireAuth = observer((props: RequireAuthProps) => {
  const { children } = props

  const authStore = useAuthStore()

  const location = useLocation()

  const renderRedirect = () => (
    <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />
  )

  if (authStore.status === 'loading') {
    return null
  }

  return authStore.hasIdentity ? <>{children}</> : renderRedirect()
})
