import { UserMenu } from '@/features/auth'
import { TopBar } from '@/shared/components'

import { ApiStatus } from '../components/ApiStatus'
import { HomeHero } from '../components/HomeHero'

import { Content, Page } from './HomePage.styles'

const demoBoardPath = '/board/demo'

export const HomePage = () => {
  const renderTopBar = () => <TopBar title="Mirro" subtitle="Collaborative whiteboard" actions={<UserMenu showBoardsLink />} />

  const renderContent = () => (
    <Content>
      <HomeHero boardPath={demoBoardPath} />
      <ApiStatus />
    </Content>
  )

  return (
    <Page>
      {renderTopBar()}
      {renderContent()}
    </Page>
  )
}
