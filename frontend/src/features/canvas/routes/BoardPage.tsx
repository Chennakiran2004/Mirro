import { useParams } from 'react-router-dom'

import { Button, TopBar } from '@/shared/components'

import { CanvasSurface } from '../components/CanvasSurface'
import { ToolRail } from '../components/ToolRail'
import { ZoomControl } from '../components/ZoomControl'

import { Page, Workspace } from './BoardPage.styles'

export const BoardPage = () => {
  const { boardId = '' } = useParams()

  const renderActions = () => (
    <>
      <Button variant="outlineOnInk" disabled>
        History
      </Button>
      <Button disabled>Share</Button>
    </>
  )

  const renderTopBar = () => (
    <TopBar title="Untitled board" subtitle={`Board ${boardId}`} actions={renderActions()} />
  )

  const renderWorkspace = () => (
    <Workspace>
      <CanvasSurface />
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
