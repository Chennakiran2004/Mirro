import { observer } from 'mobx-react-lite'
import { useCallback, useState } from 'react'

import { useAuthStore } from '@/features/auth'

import { ClosingCall } from '../components/ClosingCall'
import { DemoDialog } from '../components/DemoDialog'
import { DiagramSection } from '../components/DiagramSection'
import { FeatureGrid } from '../components/FeatureGrid'
import { HomeHero } from '../components/HomeHero'
import { LandingFooter } from '../components/LandingFooter'
import { LandingHeader } from '../components/LandingHeader'
import { StackStrip } from '../components/StackStrip'
import { StepsSection } from '../components/StepsSection'
import { landingPaths } from '../services/landingContent'

import { Page } from './HomePage.styles'

export const HomePage = observer(() => {
  const authStore = useAuthStore()

  const [isDemoOpen, setIsDemoOpen] = useState(false)

  const { isSignedIn } = authStore

  const startPath = isSignedIn ? landingPaths.boards : landingPaths.register

  const openDemo = useCallback(() => setIsDemoOpen(true), [])

  const closeDemo = useCallback(() => setIsDemoOpen(false), [])

  const renderSections = () => (
    <main>
      <HomeHero startPath={startPath} onWatchDemo={openDemo} />
      <FeatureGrid />
      <StepsSection />
      <DiagramSection />
      <StackStrip />
      <ClosingCall startPath={startPath} onWatchDemo={openDemo} />
    </main>
  )

  const renderDemoDialog = () => {
    if (!isDemoOpen) {
      return null
    }

    return <DemoDialog startPath={startPath} onClose={closeDemo} />
  }

  return (
    <Page>
      <LandingHeader isSignedIn={isSignedIn} />
      {renderSections()}
      <LandingFooter isSignedIn={isSignedIn} />
      {renderDemoDialog()}
    </Page>
  )
})
