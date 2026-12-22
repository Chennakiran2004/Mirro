import { Button, TopBar } from '@/shared/components'

import { BoardStage } from '../components/BoardStage'
import { ConnectionBadge } from '../components/ConnectionBadge'
import { HistoryControl } from '../components/HistoryControl'
import { ToolRail } from '../components/ToolRail'
import { ZoomControl } from '../components/ZoomControl'
import { useBoardSession } from '../providers/BoardSessionProvider'

import { Page, Workspace } from './BoardPage.styles'

export const BoardPage = () => {
  const session = useBoardSession()

  const renderActions = () => (
    <>
      <ConnectionBadge />
      <HistoryControl />
      <Button disabled>Share</Button>
    </>
  )

  const renderTopBar = () => (
    <TopBar title="Untitled board" subtitle={`Board ${session.boardId}`} actions={renderActions()} />
  )

  const renderWorkspace = () => (
    <Workspace>
      <BoardStage />
      <ToolRail />
      <ZoomControl />
    </Workspace>
  )

  return (
    <Page>
      {renderTopBar()}
      {renderWorkspace()}
    </Page>
  )
}
