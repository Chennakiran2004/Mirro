import { roleLabels } from '@/shared/types/boardRole'

import type { BoardSummary } from '../../services/boardsService'

import { Card, DeleteButton, Footer, Meta, NameLink, RoleTag } from './BoardCard.styles'

type BoardCardProps = {
  board: BoardSummary
  onDelete: (boardId: string) => void
}

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })

export const BoardCard = (props: BoardCardProps) => {
  const { board, onDelete } = props

  const handleDelete = () => {
    if (window.confirm(`Delete "${board.name}"? This cannot be undone.`)) {
      onDelete(board.id)
    }
  }

  const renderName = () => <NameLink to={`/board/${board.id}`}>{board.name}</NameLink>

  const renderMeta = () => (
    <Meta>
      Updated {formatDate(board.updatedAt)} · {board.memberCount}{' '}
      {board.memberCount === 1 ? 'member' : 'members'}
    </Meta>
  )

  const renderDelete = () => {
    if (board.role !== 'OWNER') {
      return null
    }

    return (
      <DeleteButton type="button" onClick={handleDelete}>
        Delete
      </DeleteButton>
    )
  }

  const renderFooter = () => (
    <Footer>
      <RoleTag>{roleLabels[board.role]}</RoleTag>
      {renderDelete()}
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
