import { observer } from 'mobx-react-lite'
import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'

import { TopBar } from '@/shared/components'

import { BoardCard } from '../components/BoardCard'
import { NewBoardPanel } from '../components/NewBoardPanel'
import { useBoardsStore } from '../providers/BoardsStoreProvider'

import { Content, ErrorText, Grid, Heading, Message, Page, SectionTitle } from './BoardsPage.styles'

type BoardsPageProps = {
  topBarActions: ReactNode
  notice?: ReactNode
}

export const BoardsPage = observer((props: BoardsPageProps) => {
  const { topBarActions, notice = null } = props

  const boardsStore = useBoardsStore()

  const navigate = useNavigate()

  const { boards, isLoading, isEmpty, isCreating, busyBoardId, error, load, rename, remove } =
    boardsStore

  useEffect(() => {
    void load()
  }, [load])

  const handleCreate = async (name: string, templateId: string | null) => {
    const board = await boardsStore.create(name)

    if (board) {
      const query = templateId ? `?template=${encodeURIComponent(templateId)}` : ''

      navigate(`/board/${board.id}${query}`)
    }

    return board !== null
  }

  const renderError = () => {
    if (!error) {
      return null
    }

    return <ErrorText role="alert">{error}</ErrorText>
  }

  const renderStatus = () => {
    if (isLoading && boards.length === 0) {
      return <Message>Loading your boards</Message>
    }

    if (isEmpty) {
      return <Message>You have no boards yet. Create your first one above.</Message>
    }

    return null
  }

  const renderRecentHeading = () => <SectionTitle>Recent boards</SectionTitle>

  const renderBoards = () => (
    <Grid>
      {boards.map((board) => (
        <BoardCard
          key={board.id}
          board={board}
          isBusy={busyBoardId === board.id}
          onRename={(boardId, name) => void rename(boardId, name)}
          onDelete={(boardId) => void remove(boardId)}
        />
      ))}
    </Grid>
  )

  return (
    <Page>
      <TopBar title="Mirro" subtitle="Your boards" actions={topBarActions} />
      <Content>
        <Heading>Your boards</Heading>
        {notice}
        <NewBoardPanel isCreating={isCreating} onCreate={handleCreate} />
        {renderError()}
        {renderRecentHeading()}
        {renderStatus()}
        {renderBoards()}
      </Content>
    </Page>
  )
})
