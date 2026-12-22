import { Navigate, useParams } from 'react-router-dom'

import { BoardSessionProvider } from '../providers/BoardSessionProvider'
import { BoardShortcutsProvider } from '../providers/BoardShortcutsProvider'

import { BoardPage } from './BoardPage'

export const BoardRoute = () => {
  const { boardId } = useParams()

  if (!boardId) {
    return <Navigate to="/" replace />
  }

  const renderPage = () => (
    <BoardShortcutsProvider>
      <BoardPage />
    </BoardShortcutsProvider>
  )

  return (
    <BoardSessionProvider key={boardId} boardId={boardId}>
      {renderPage()}
    </BoardSessionProvider>
  )
}
