import { Avatar } from '@/shared/components'
import { formatDateTime } from '@/shared/lib/formatTime'

import type { BoardComment, BoardPerson, CommentThread } from '../../services/commentsService'
import { CommentComposer } from '../CommentComposer'

import {
  Anchor,
  AuthorLine,
  Card,
  CommentBody,
  CommentRow,
  Header,
  Text,
  TextButton,
  Time,
} from './ThreadCard.styles'

type ThreadCardProps = {
  thread: CommentThread
  people: BoardPerson[]
  canComment: boolean
  isHighlighted: boolean
  onReply: (threadId: string, text: string) => Promise<boolean>
  onToggleResolved: (threadId: string, resolved: boolean) => void
  onFocusObject: (objectId: string) => void
}

export const ThreadCard = (props: ThreadCardProps) => {
  const { thread, people, canComment, isHighlighted, onReply, onToggleResolved, onFocusObject } = props

  const { objectId } = thread

  const handleAnchorClick = () => {
    if (objectId) {
      onFocusObject(objectId)
    }
  }

  const renderResolve = () => {
    if (!canComment) {
      return null
    }

    return (
      <TextButton type="button" onClick={() => onToggleResolved(thread.id, !thread.resolved)}>
        {thread.resolved ? 'Reopen' : 'Resolve'}
      </TextButton>
    )
  }

  const renderHeader = () => (
    <Header>
      <Anchor type="button" disabled={!objectId} onClick={handleAnchorClick}>
        {objectId ? 'On an object' : 'On the board'}
        {thread.resolved ? ' · Resolved' : ''}
      </Anchor>
      {renderResolve()}
    </Header>
  )

  const renderComment = (comment: BoardComment) => (
    <CommentRow key={comment.id}>
      <Avatar name={comment.author.name} color={comment.author.cursorColor} size={28} />
      <CommentBody>
        <AuthorLine>
          {comment.author.name}
          <Time>{formatDateTime(comment.createdAt)}</Time>
        </AuthorLine>
        <Text>{comment.text}</Text>
      </CommentBody>
    </CommentRow>
  )

  const renderReply = () => {
    if (!canComment || thread.resolved) {
      return null
    }

    return (
      <CommentComposer
        placeholder="Reply"
        submitLabel="Reply"
        people={people}
        onSubmit={(text) => onReply(thread.id, text)}
      />
    )
  }

  return (
    <Card $highlighted={isHighlighted}>
      {renderHeader()}
      {thread.comments.map(renderComment)}
      {renderReply()}
    </Card>
  )
}
