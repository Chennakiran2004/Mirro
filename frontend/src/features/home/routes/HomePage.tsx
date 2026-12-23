import { observer } from 'mobx-react-lite'
import { useCallback, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'

import { useAuthStore } from '@/features/auth'

import { ClosingCall } from '../components/ClosingCall'
import { DemoDialog } from '../components/DemoDialog'
import { DiagramSection } from '../components/DiagramSection'
import { FeatureGrid } from '../components/FeatureGrid'
import { HomeHero } from '../components/HomeHero'
import { LandingFooter } from '../components/LandingFooter'
import { LandingHeader } from '../components/LandingHeader'
import { NameBoardDialog } from '../components/NameBoardDialog'
import { StepsSection } from '../components/StepsSection'
import { landingPaths } from '../services/landingContent'
import { quickStart } from '../services/quickStart'

import { Page } from './HomePage.styles'

export const HomePage = observer(() => {
  const authStore = useAuthStore()

  const navigate = useNavigate()

  const [isDemoOpen, setIsDemoOpen] = useState(false)
  const [isStarting, setIsStarting] = useState(false)
  const [isNaming, setIsNaming] = useState(false)

  const { isSignedIn, isGuest, hasIdentity } = authStore

  const startBoard = useCallback(() => {
    if (isSignedIn) {
      navigate(landingPaths.boards)

      return
    }

    setIsDemoOpen(false)
    setIsNaming(true)
  }, [isSignedIn, navigate])

  const createBoard = useCallback(
    async (name: string) => {
      setIsStarting(true)

      try {
        const hasSession = await authStore.startGuest()

        navigate(hasSession ? await quickStart.openBoard(name) : landingPaths.register)
      } catch {
        navigate(landingPaths.register)
      }
    },
    [authStore, navigate],
  )

  const closeNaming = useCallback(() => setIsNaming(false), [])

  const openDemo = useCallback(() => setIsDemoOpen(true), [])

  const closeDemo = useCallback(() => setIsDemoOpen(false), [])

  const renderSections = () => (
    <main>
      <HomeHero isStarting={isStarting} onStart={startBoard} onWatchDemo={openDemo} />
      <FeatureGrid />
      <StepsSection />
      <DiagramSection />
      <ClosingCall isStarting={isStarting} onStart={startBoard} onWatchDemo={openDemo} />
    </main>
  )

  const renderDemoDialog = () => {
    if (!isDemoOpen) {
      return null
    }

    return <DemoDialog onStart={startBoard} onClose={closeDemo} />
  }

  const renderNameDialog = () => {
    if (!isNaming) {
      return null
    }

    return (
      <NameBoardDialog
        isCreating={isStarting}
        onCreate={(name) => void createBoard(name)}
        onClose={closeNaming}
      />
    )
  }

  if (authStore.status === 'loading') {
    return null
  }

  if (hasIdentity && !isStarting) {
    return <Navigate to={landingPaths.boards} replace />
  }

  return (
    <Page>
      <LandingHeader
        isSignedIn={isSignedIn}
        isGuest={isGuest}
        isStarting={isStarting}
        onStart={startBoard}
      />
      {renderSections()}
      <LandingFooter isSignedIn={hasIdentity} />
      {renderDemoDialog()}
      {renderNameDialog()}
    </Page>
  )
})
