import { useState } from 'react'
import type { ChangeEvent, KeyboardEvent } from 'react'

import { roleLabels } from '@/shared/types/boardRole'

import type { BoardSummary } from '../../services/boardsService'

import {
  Actions,
  Card,
  DeleteButton,
  Footer,
  Meta,
  NameInput,
  NameLink,
  RenameButton,
  RoleTag,
} from './BoardCard.styles'

type BoardCardProps = {
  board: BoardSummary
  isBusy: boolean
  onRename: (boardId: string, name: string) => void
  onDelete: (boardId: string) => void
}

const maxNameLength = 80

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })

export const BoardCard = (props: BoardCardProps) => {
  const { board, isBusy, onRename, onDelete } = props

  const [draft, setDraft] = useState<string | null>(null)

  const isOwner = board.role === 'OWNER'

  const handleDelete = () => {
    if (window.confirm(`Delete "${board.name}"? This cannot be undone.`)) {
      onDelete(board.id)
    }
  }

  const commitRename = () => {
    const nextName = draft?.trim() ?? ''

    setDraft(null)

    if (nextName.length > 0 && nextName !== board.name) {
      onRename(board.id, nextName)
    }
  }

  const handleDraftChange = (event: ChangeEvent<HTMLInputElement>) => {
    setDraft(event.target.value)
  }

  const handleDraftKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      commitRename()
    }

    if (event.key === 'Escape') {
      setDraft(null)
    }
  }

  const renderName = () => {
    if (draft !== null) {
      return (
        <NameInput
          aria-label={`New name for ${board.name}`}
          value={draft}
          maxLength={maxNameLength}
          autoFocus
          onChange={handleDraftChange}
          onKeyDown={handleDraftKeyDown}
          onBlur={commitRename}
          onFocus={(event) => event.target.select()}
        />
      )
    }

    return <NameLink to={`/board/${board.id}`}>{board.name}</NameLink>
  }

  const renderMeta = () => (
    <Meta>
      Updated {formatDate(board.updatedAt)} · {board.memberCount}{' '}
      {board.memberCount === 1 ? 'member' : 'members'}
    </Meta>
  )

  const renderActions = () => {
    if (!isOwner) {
      return null
    }

    return (
      <Actions>
        <RenameButton type="button" disabled={isBusy} onClick={() => setDraft(board.name)}>
          Rename
        </RenameButton>
        <DeleteButton type="button" disabled={isBusy} onClick={handleDelete}>
          {isBusy ? 'Working…' : 'Delete'}
        </DeleteButton>
      </Actions>
    )
  }

  const renderFooter = () => (
    <Footer>
      <RoleTag>{roleLabels[board.role]}</RoleTag>
      {renderActions()}
    </Footer>
  )

  return (
    <Card>
      {renderName()}
      {renderMeta()}
      {renderFooter()}
    </Card>
  )
}
