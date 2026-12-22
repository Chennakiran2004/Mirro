import { observer } from 'mobx-react-lite'
import { useEffect, useState } from 'react'

import { SidePanel } from '@/shared/components'

import type { CommentThread } from '../../services/commentsService'
import { CommentsStore } from '../../store/CommentsStore'
import { CommentComposer } from '../CommentComposer'
import { ThreadCard } from '../ThreadCard'

import { ErrorText, Message, Toggle, Toolbar } from './CommentsPanel.styles'

type CommentsPanelProps = {
  boardId: string
  canComment: boolean
  isSignedIn: boolean
  selectedObjectId: string | null
  subscribeToChanges: (onChange: () => void) => () => void
  onFocusObject: (objectId: string) => void
  onClose: () => void
}

export const CommentsPanel = observer((props: CommentsPanelProps) => {
  const {
    boardId,
    canComment,
    isSignedIn,
    selectedObjectId,
    subscribeToChanges,
    onFocusObject,
    onClose,
  } = props

  const [store] = useState(() => new CommentsStore(boardId))

  const { visibleThreads, people, showResolved, isLoading, error } = store

  const canWrite = canComment && isSignedIn

  useEffect(() => {
    void store.load()

    return subscribeToChanges(() => {
      void store.load()
    })
  }, [store, subscribeToChanges])

  const renderComposer = () => {
    if (!canWrite) {
      return <Message>{isSignedIn ? 'Your role can read comments only.' : 'Sign in to comment.'}</Message>
    }

    return (
      <CommentComposer
        placeholder={selectedObjectId ? 'Comment on the selected object' : 'Comment on the board'}
        submitLabel="Comment"
        people={people}
        onSubmit={(text) => store.createThread(text, selectedObjectId ?? undefined)}
      />
    )
  }

  const renderToolbar = () => (
    <Toolbar>
      <Message>{store.openCount} open</Message>
      <Toggle>
        <input type="checkbox" checked={showResolved} onChange={store.toggleResolved} />
        Show resolved
      </Toggle>
    </Toolbar>
  )

  const renderStatus = () => {
    if (error) {
      return <ErrorText role="alert">{error}</ErrorText>
    }

    if (isLoading && visibleThreads.length === 0) {
      return <Message>Loading comments</Message>
    }

    if (visibleThreads.length === 0) {
      return <Message>No comments yet.</Message>
    }

    return null
  }

  const renderThread = (thread: CommentThread) => (
    <ThreadCard
      key={thread.id}
      thread={thread}
      people={people}
      canComment={canWrite}
      isHighlighted={thread.objectId !== null && thread.objectId === selectedObjectId}
      onReply={store.reply}
      onToggleResolved={(threadId, resolved) => void store.setResolved(threadId, resolved)}
      onFocusObject={onFocusObject}
    />
  )

  return (
    <SidePanel title="Comments" onClose={onClose}>
      {renderComposer()}
      {renderToolbar()}
      {renderStatus()}
      {visibleThreads.map(renderThread)}
    </SidePanel>
  )
})
