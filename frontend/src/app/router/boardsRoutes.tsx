import { observer } from 'mobx-react-lite'
import type { RouteObject } from 'react-router-dom'

import { GuestNotice, RequireAuth, UserMenu, useAuthStore } from '@/features/auth'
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

  const renderNotice = () => {
    if (!authStore.isGuest) {
      return null
    }

    return (
      <GuestNotice
        text="Guest boards: kept in this browser for 7 days."
        actionLabel="Sign up to keep them"
      />
    )
  }

  return (
    <RequireAuth>
      <BoardsStoreProvider>
        <BoardsPage topBarActions={renderActions()} notice={renderNotice()} />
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
