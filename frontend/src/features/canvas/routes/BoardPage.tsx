import { observer } from 'mobx-react-lite'
import { useCallback, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

import { AiPanel } from '@/features/ai'
import { SignInPrompt, UserMenu, useAuthStore } from '@/features/auth'
import { ShareDialog, boardsService } from '@/features/boards'
import { CommentsPanel } from '@/features/comments'
import { HistoryPanel } from '@/features/history'
import { NotificationBell } from '@/features/notifications'
import { Button, TopBar } from '@/shared/components'
import { roleLabels } from '@/shared/types/boardRole'

import { BoardStage } from '../components/BoardStage'
import { BoardTitle } from '../components/BoardTitle'
import { ExportButton } from '../components/ExportButton'
import { ConnectionBadge } from '../components/ConnectionBadge'
import { HistoryControl } from '../components/HistoryControl'
import { PanelToggle } from '../components/PanelToggle'
import { PresenceList } from '../components/PresenceList'
import { StyleBar } from '../components/StyleBar'
import { ToolRail } from '../components/ToolRail'
import { ZoomControl } from '../components/ZoomControl'
import { useBoardSession } from '../providers/BoardSessionProvider'

import { Notice, NoticeLink, Page, Workspace } from './BoardPage.styles'

const commentsChangedEvent = 'comments:changed'

const aiJobsChangedEvent = 'ai:jobs:changed'

const boardRenamedEvent = 'board:renamed'

export const BoardPage = observer(() => {
  const session = useBoardSession()

  const authStore = useAuthStore()

  const location = useLocation()

  const [isShareOpen, setIsShareOpen] = useState(false)

  const { ui } = session

  const selectedObjectId = ui.selectedIds.length === 1 ? (ui.selectedIds[0] ?? null) : null

  const subscribeToCommentChanges = useCallback(
    (onChange: () => void) =>
      session.onServerEvent((event) => {
        if (event === commentsChangedEvent) {
          onChange()
        }
      }),
    [session],
  )

  const subscribeToAiChanges = useCallback(
    (onChange: () => void) =>
      session.onServerEvent((event) => {
        if (event === aiJobsChangedEvent) {
          onChange()
        }
      }),
    [session],
  )

  useEffect(
    () =>
      session.onServerEvent((event) => {
        if (event === boardRenamedEvent) {
          boardsService
            .fetchAccess(session.boardId)
            .then((access) => session.setBoardName(access.board.name))
            .catch(() => undefined)
        }
      }),
    [session],
  )

  const handleRename = (name: string) => {
    const previousName = session.boardName

    session.setBoardName(name)

    boardsService.rename(session.boardId, name).catch(() => session.setBoardName(previousName))
  }

  const renderTitle = () => (
    <BoardTitle name={session.boardName} canRename={session.isOwner} onRename={handleRename} />
  )

  const renderAiToggle = () => {
    if (!session.canEdit) {
      return null
    }

    return <PanelToggle panel="ai" label="AI" />
  }

  const renderHistoryControl = () => {
    if (!session.canEdit) {
      return null
    }

    return <HistoryControl />
  }

  const renderShareButton = () => {
    if (!session.isOwner) {
      return null
    }

    return <Button onClick={() => setIsShareOpen(true)}>Share</Button>
  }

  const renderActions = () => (
    <>
      <ConnectionBadge />
      <PresenceList />
      {renderHistoryControl()}
      {renderAiToggle()}
      <PanelToggle panel="comments" label="Comments" />
      <PanelToggle panel="history" label="History" />
      <ExportButton />
      {renderShareButton()}
      <NotificationBell isSignedIn={authStore.isSignedIn} />
      <UserMenu showBoardsLink={authStore.isGuest} />
    </>
  )

  const renderGuestNotice = () => (
    <Notice role="status">
      Guest board: kept in this browser for 7 days.
      <NoticeLink to="/register" state={{ from: `${location.pathname}${location.search}` }}>
        Sign up to keep it
      </NoticeLink>
    </Notice>
  )

  const renderNotice = () => {
    if (session.isOwner && authStore.isGuest) {
      return renderGuestNotice()
    }

    if (session.canEdit) {
      return null
    }

    if (!authStore.isSignedIn) {
      return (
        <Notice role="status">
          You are watching this board live.
          <NoticeLink to="/register" state={{ from: `${location.pathname}${location.search}` }}>
            Sign up to edit
          </NoticeLink>
        </Notice>
      )
    }

    return (
      <Notice role="status">{roleLabels[session.role]} access: you can look but not edit</Notice>
    )
  }

  const renderPanel = () => {
    if (ui.activePanel === 'history') {
      return (
        <HistoryPanel boardId={session.boardId} canEdit={session.canEdit} onClose={ui.closePanel} />
      )
    }

    if (ui.activePanel === 'comments') {
      return (
        <CommentsPanel
          boardId={session.boardId}
          canComment={session.canComment}
          isSignedIn={authStore.hasIdentity}
          selectedObjectId={selectedObjectId}
          subscribeToChanges={subscribeToCommentChanges}
          onFocusObject={session.focusObject}
          onClose={ui.closePanel}
        />
      )
    }

    if (ui.activePanel === 'ai') {
      return (
        <AiPanel
          boardId={session.boardId}
          canUse={session.canEdit && authStore.hasIdentity}
          isGuest={authStore.isGuest}
          selectedNoteIds={session.selectedStickyIds}
          getDiagramOrigin={session.getDiagramOrigin}
          subscribeToChanges={subscribeToAiChanges}
          onInsertText={session.insertText}
          onClose={ui.closePanel}
        />
      )
    }

    return null
  }

  const renderShareDialog = () => {
    if (!isShareOpen) {
      return null
    }

    if (authStore.isGuest) {
      return (
        <SignInPrompt
          title="Sign in to share"
          text="Create a free account to share this board. It moves into your account, with everything on it."
          onClose={() => setIsShareOpen(false)}
        />
      )
    }

    return <ShareDialog boardId={session.boardId} onClose={() => setIsShareOpen(false)} />
  }

  return (
    <Page>
      <TopBar
        title={session.boardName}
        homePath={authStore.hasIdentity ? '/boards' : '/'}
        titleContent={renderTitle()}
        actions={renderActions()}
      />
      <Workspace>
        <BoardStage />
        <ToolRail />
        <StyleBar />
        <ZoomControl />
        {renderNotice()}
        {renderPanel()}
      </Workspace>
      {renderShareDialog()}
    </Page>
  )
})
