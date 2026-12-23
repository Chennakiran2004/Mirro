import { observer } from 'mobx-react-lite'
import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'

import { TopBar } from '@/shared/components'

import { BoardCard } from '../components/BoardCard'
import { CreateBoardForm } from '../components/CreateBoardForm'
import { useBoardsStore } from '../providers/BoardsStoreProvider'

import { Content, ErrorText, Grid, Heading, Message, Page } from './BoardsPage.styles'

type BoardsPageProps = {
  topBarActions: ReactNode
  notice?: ReactNode
}

export const BoardsPage = observer((props: BoardsPageProps) => {
  const { topBarActions, notice = null } = props

  const boardsStore = useBoardsStore()

  const navigate = useNavigate()

  const { boards, isLoading, isEmpty, isCreating, error, load, rename, remove } = boardsStore

  useEffect(() => {
    void load()
  }, [load])

  const handleCreate = async (name: string) => {
    const board = await boardsStore.create(name)

    if (board) {
      navigate(`/board/${board.id}`)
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

  const renderBoards = () => (
    <Grid>
      {boards.map((board) => (
        <BoardCard
          key={board.id}
          board={board}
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
        <CreateBoardForm isCreating={isCreating} onCreate={handleCreate} />
        {renderError()}
        {renderStatus()}
        {renderBoards()}
      </Content>
    </Page>
  )
})
