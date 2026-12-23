import { observer } from 'mobx-react-lite'
import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import { useTheme } from 'styled-components'

import { useAuthStore } from '@/features/auth'
import { RequestAccess, boardsService } from '@/features/boards'
import type { BoardAccess } from '@/features/boards'
import { TopBar } from '@/shared/components'
import { getErrorStatus } from '@/shared/lib/apiClient'
import { authStorage } from '@/shared/lib/authStorage'
import { getGuestId, getGuestName, pickColor } from '@/shared/lib/guestIdentity'

import { BoardSessionProvider } from '../providers/BoardSessionProvider'
import { BoardShortcutsProvider } from '../providers/BoardShortcutsProvider'
import type { BoardPanel } from '../store/CanvasUiStore'

import { BoardPage } from './BoardPage'
import { Page, StatusPage, StatusText, StatusTitle } from './BoardPage.styles'
import { InitialPanel } from './InitialPanel'
import { InitialTemplate } from './InitialTemplate'

type AccessState =
  | { status: 'loading' }
  | { status: 'ready'; access: BoardAccess }
  | { status: 'signInRequired' }
  | { status: 'denied' }
  | { status: 'error' }

const panelNames: BoardPanel[] = ['history', 'comments', 'ai']

export const BoardRoute = observer(() => {
  const { boardId } = useParams()

  const [searchParams, setSearchParams] = useSearchParams()

  const theme = useTheme()

  const authStore = useAuthStore()

  const [state, setState] = useState<AccessState>({ status: 'loading' })

  const shareToken = searchParams.get('share')
  const requestedPanel = panelNames.find((panel) => panel === searchParams.get('panel')) ?? null
  const requestedTemplate = searchParams.get('template')
  const inviteToken = searchParams.get('invite')
  const isSignedIn = authStore.isSignedIn
  const authStatus = authStore.status
  const userId = authStore.user?.id

  useEffect(() => {
    if (!boardId || authStatus === 'loading') {
      return
    }

    let isCurrent = true

    authStorage.setShareToken(shareToken)
    setState({ status: 'loading' })

    const acceptInvite =
      inviteToken && isSignedIn
        ? boardsService.acceptInvite(boardId, inviteToken).catch(() => undefined)
        : Promise.resolve()

    acceptInvite
      .then(() => boardsService.fetchAccess(boardId))
      .then((access) => {
        if (isCurrent) {
          setState({ status: 'ready', access })
        }
      })
      .catch((error: unknown) => {
        if (!isCurrent) {
          return
        }

        const status = getErrorStatus(error)

        if (status === 401) {
          setState({ status: 'signInRequired' })
        } else if (status === 403 || status === 404) {
          setState({ status: 'denied' })
        } else {
          setState({ status: 'error' })
        }
      })

    return () => {
      isCurrent = false
      authStorage.setShareToken(null)
    }
  }, [boardId, shareToken, inviteToken, isSignedIn, authStatus, userId])

  const refreshAccess = useCallback(() => {
    if (!boardId) {
      return
    }

    boardsService
      .fetchAccess(boardId)
      .then((access) => setState({ status: 'ready', access }))
      .catch((error: unknown) => {
        const status = getErrorStatus(error)

        if (status === 401 || status === 403 || status === 404) {
          setState({ status: 'denied' })
        }
      })
  }, [boardId])

  const clearRequestedTemplate = useCallback(() => {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current)

        next.delete('template')

        return next
      },
      { replace: true },
    )
  }, [setSearchParams])

  if (!boardId) {
    return <Navigate to="/" replace />
  }

  const boardPath = inviteToken ? `/board/${boardId}?invite=${inviteToken}` : `/board/${boardId}`

  const renderStatus = (title: string, text: string) => (
    <Page>
      <TopBar title="Mirro" />
      <StatusPage>
        <StatusTitle>{title}</StatusTitle>
        <StatusText>{text}</StatusText>
        <Link to="/">Back to the home page</Link>
      </StatusPage>
    </Page>
  )

  const renderBoard = (access: BoardAccess) => {
    const guestId = getGuestId()
    const { user, token } = authStore

    const presenceUser =
      user && !user.isGuest
        ? { id: user.id, name: user.name, color: user.cursorColor }
        : {
            id: guestId,
            name: getGuestName(guestId),
            color: pickColor(guestId, theme.colors.cursors),
          }

    return (
      <BoardSessionProvider
        key={`${boardId}:${presenceUser.id}:${access.role}`}
        boardId={boardId}
        boardName={access.board.name}
        role={access.role}
        user={presenceUser}
        credentials={{ accessToken: token ?? undefined, shareToken: shareToken ?? undefined }}
      >
        <BoardShortcutsProvider>
          <InitialPanel panel={requestedPanel} />
          <InitialTemplate templateId={requestedTemplate} onApplied={clearRequestedTemplate} />
          <BoardPage onAccessChanged={refreshAccess} />
        </BoardShortcutsProvider>
      </BoardSessionProvider>
    )
  }

  if (state.status === 'signInRequired') {
    return (
      <Navigate to={inviteToken ? '/register' : '/login'} replace state={{ from: boardPath }} />
    )
  }

  if (state.status === 'denied' && inviteToken && !isSignedIn) {
    return <Navigate to="/register" replace state={{ from: boardPath }} />
  }

  if (state.status === 'denied') {
    return (
      <Page>
        <TopBar title="Mirro" />
        <StatusPage>
          <RequestAccess
            boardId={boardId}
            canRequest={authStore.isSignedIn}
            returnPath={boardPath}
            onGranted={refreshAccess}
          />
        </StatusPage>
      </Page>
    )
  }

  if (state.status === 'error') {
    return renderStatus(
      'The board could not be loaded',
      'Check that the backend is running, then reload the page.',
    )
  }

  if (state.status === 'loading') {
    return renderStatus('Loading board', 'Checking your access.')
  }

  return renderBoard(state.access)
})
