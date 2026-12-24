import { observer } from 'mobx-react-lite'
import { useCallback, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

import { AiPanel } from '@/features/ai'
import { SignInPrompt, UserMenu, useAuthStore } from '@/features/auth'
import { ShareDialog, boardsService } from '@/features/boards'
import { CommentsPanel } from '@/features/comments'
import { HistoryPanel } from '@/features/history'
import { NotificationBell } from '@/features/notifications'
import { TemplateGallery } from '@/features/templates'
import { Button, OverflowMenu, TopBar } from '@/shared/components'
import { roleLabels } from '@/shared/types/boardRole'

import { BoardStage } from '../components/BoardStage'
import { BoardTitle } from '../components/BoardTitle'
import { ExportButton } from '../components/ExportButton'
import { ConnectionBadge } from '../components/ConnectionBadge'
import { HistoryControl } from '../components/HistoryControl'
import { PanelToggle } from '../components/PanelToggle'
import { PresenceList } from '../components/PresenceList'
import { ShortcutsDialog } from '../components/ShortcutsDialog'
import { CropDialog } from '../components/CropDialog'
import { TemplatesButton } from '../components/TemplatesButton'
import { StyleBar } from '../components/StyleBar'
import { ToolRail } from '../components/ToolRail'
import { ZoomControl } from '../components/ZoomControl'
import { useBoardSession } from '../providers/BoardSessionProvider'

import {
  Notice,
  NoticeButton,
  NoticeLink,
  Page,
  PhoneHistory,
  RequestBadge,
  Workspace,
} from './BoardPage.styles'

const commentsChangedEvent = 'comments:changed'

const aiJobsChangedEvent = 'ai:jobs:changed'

const boardRenamedEvent = 'board:renamed'

const accessChangedEvent = 'access:changed'

const requestsChangedEvent = 'access:requests:changed'

type EditRequest = 'unknown' | 'none' | 'pending'

type BoardPageProps = {
  onAccessChanged: () => void
}

export const BoardPage = observer((props: BoardPageProps) => {
  const { onAccessChanged } = props

  const session = useBoardSession()

  const authStore = useAuthStore()

  const location = useLocation()

  const [isShareOpen, setIsShareOpen] = useState(false)
  const [requestCount, setRequestCount] = useState(0)
  const [editRequest, setEditRequest] = useState<EditRequest>('unknown')
  const [isAskingToEdit, setIsAskingToEdit] = useState(false)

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

  const subscribeToAccessChanges = useCallback(
    (onChange: () => void) =>
      session.onServerEvent((event) => {
        if (event === accessChangedEvent) {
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

  const canManageAccess = session.isOwner && authStore.isSignedIn
  const canAskToEdit = !session.canEdit && authStore.isSignedIn

  useEffect(() => {
    if (!canManageAccess) {
      return
    }

    const loadCount = () => {
      boardsService
        .countRequests(session.boardId)
        .then(setRequestCount)
        .catch(() => undefined)
    }

    loadCount()

    return session.onServerEvent((event) => {
      if (event === requestsChangedEvent) {
        loadCount()
      }
    })
  }, [session, canManageAccess])

  useEffect(() => {
    if (!canAskToEdit) {
      return
    }

    boardsService
      .fetchOwnRequest(session.boardId)
      .then(setEditRequest)
      .catch(() => setEditRequest('none'))
  }, [session, canAskToEdit])

  useEffect(
    () =>
      session.onServerEvent((event) => {
        if (event === accessChangedEvent) {
          onAccessChanged()
        }
      }),
    [session, onAccessChanged],
  )

  const handleAskToEdit = () => {
    setIsAskingToEdit(true)

    boardsService
      .requestAccess(session.boardId, '')
      .then(() => setEditRequest('pending'))
      .catch(() => session.ui.showNotice('The request could not be sent. Try again.'))
      .finally(() => setIsAskingToEdit(false))
  }

  const handleShareClosed = () => {
    setIsShareOpen(false)

    if (canManageAccess) {
      boardsService
        .countRequests(session.boardId)
        .then(setRequestCount)
        .catch(() => undefined)
    }
  }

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

  const renderTemplatesButton = () => {
    if (!session.canEdit) {
      return null
    }

    return <TemplatesButton />
  }

  const handleUseTemplate = (templateId: string) => {
    ui.closeTemplateGallery()
    session.applyTemplate(templateId)
  }

  const renderTemplateGallery = () => {
    if (!ui.isTemplateGalleryOpen || !session.canEdit) {
      return null
    }

    const selectedCount = ui.selectedIds.length

    return (
      <TemplateGallery
        useLabel={session.objects.count === 0 ? 'Use this template' : 'Add to board'}
        onUse={handleUseTemplate}
        onClose={ui.closeTemplateGallery}
        saveSource={{
          label: selectedCount > 0 ? 'Save selection as template' : 'Save board as template',
          capture: session.captureTemplate,
        }}
      />
    )
  }

  const renderHistoryControl = () => {
    if (!session.canEdit) {
      return null
    }

    return <HistoryControl />
  }

  const renderPhoneHistory = () => {
    if (!session.canEdit) {
      return null
    }

    return (
      <PhoneHistory>
        <HistoryControl />
      </PhoneHistory>
    )
  }

  const renderShareButton = () => {
    if (!session.isOwner) {
      return null
    }

    return (
      <Button
        aria-label={requestCount > 0 ? `Share, ${requestCount} access requests` : 'Share'}
        onClick={() => setIsShareOpen(true)}
      >
        Share
        {requestCount > 0 ? <RequestBadge>{requestCount}</RequestBadge> : null}
      </Button>
    )
  }

  const renderActions = () => (
    <>
      <OverflowMenu label="More actions">
        <ConnectionBadge />
        <PresenceList />
        {renderHistoryControl()}
        {renderTemplatesButton()}
        {renderAiToggle()}
        <PanelToggle panel="comments" label="Comments" />
        <PanelToggle panel="history" label="History" />
        <ExportButton />
        <NotificationBell isSignedIn={authStore.isSignedIn} />
        <UserMenu showBoardsLink={authStore.isGuest} />
      </OverflowMenu>
      {renderShareButton()}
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

  const renderEditRequest = () => {
    if (editRequest === 'pending') {
      return <span>Edit request sent</span>
    }

    if (editRequest === 'unknown') {
      return null
    }

    return (
      <NoticeButton type="button" disabled={isAskingToEdit} onClick={handleAskToEdit}>
        {isAskingToEdit ? 'Sending…' : 'Ask to edit'}
      </NoticeButton>
    )
  }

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
          <NoticeLink to="/login" state={{ from: `${location.pathname}${location.search}` }}>
            Sign in to ask for edit access
          </NoticeLink>
        </Notice>
      )
    }

    return (
      <Notice role="status">
        {roleLabels[session.role]} access: you can look, but not change anything.
        {renderEditRequest()}
      </Notice>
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

    return (
      <ShareDialog
        boardId={session.boardId}
        subscribeToChanges={subscribeToAccessChanges}
        onClose={handleShareClosed}
      />
    )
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
        {renderPhoneHistory()}
        {renderNotice()}
        {renderPanel()}
      </Workspace>
      {renderShareDialog()}
      {renderTemplateGallery()}
      <ShortcutsDialog />
      <CropDialog />
    </Page>
  )
})
