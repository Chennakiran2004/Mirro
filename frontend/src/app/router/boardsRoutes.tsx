import { observer } from 'mobx-react-lite'
import type { RouteObject } from 'react-router-dom'

import { RequireAuth, UserMenu, useAuthStore } from '@/features/auth'
import { BoardsPage, BoardsStoreProvider } from '@/features/boards'
import { NotificationBell } from '@/features/notifications'

const BoardsScreen = observer(() => {
  const authStore = useAuthStore()

  const renderActions = () => (
    <>
      <NotificationBell isSignedIn={authStore.isSignedIn} />
      <UserMenu />
    </>
  )

  return (
    <RequireAuth>
      <BoardsStoreProvider>
        <BoardsPage topBarActions={renderActions()} />
      </BoardsStoreProvider>
    </RequireAuth>
  )
})

export const boardsRoutes: RouteObject[] = [
  {
    path: '/boards',
    element: <BoardsScreen />,
  },
]
