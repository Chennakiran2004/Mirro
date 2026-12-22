import { observer } from 'mobx-react-lite'
import { useEffect } from 'react'

import { Button } from '@/shared/components'

import { useHealthStore } from '../../providers/HealthStoreProvider'
import type { DependencyStatus } from '../../services/healthService'
import type { ConnectionState } from '../../store/HealthStore'

import { Badge, DependencyList, DependencyRow, Header, Heading, Hint, Panel } from './ApiStatus.styles'
import type { Tone } from './ApiStatus.styles'

const stateLabels: Record<ConnectionState, string> = {
  idle: 'Not checked',
  loading: 'Checking',
  connected: 'API connected',
  degraded: 'API degraded',
  unreachable: 'API unreachable',
}

const stateTones: Record<ConnectionState, Tone> = {
  idle: 'neutral',
  loading: 'neutral',
  connected: 'success',
  degraded: 'danger',
  unreachable: 'danger',
}

const dependencyTone = (status: DependencyStatus): Tone => (status === 'up' ? 'success' : 'danger')

export const ApiStatus = observer(() => {
  const healthStore = useHealthStore()

  const { state, report, isLoading, load } = healthStore

  useEffect(() => {
    void load()
  }, [load])

  const renderHeader = () => (
    <Header>
      <Heading>System status</Heading>
      <Badge $tone={stateTones[state]}>{stateLabels[state]}</Badge>
    </Header>
  )

  const renderDependency = (name: string, status: DependencyStatus) => (
    <DependencyRow key={name}>
      <span>{name}</span>
      <Badge $tone={dependencyTone(status)}>{status === 'up' ? 'Up' : 'Down'}</Badge>
    </DependencyRow>
  )

  const renderDependencies = () => {
    if (!report) {
      return null
    }

    return (
      <DependencyList>
        {renderDependency('PostgreSQL', report.dependencies.database)}
        {renderDependency('Redis', report.dependencies.redis)}
      </DependencyList>
    )
  }

  const renderHint = () => {
    if (state !== 'unreachable') {
      return null
    }

    return <Hint>Start the backend with npm run dev in the backend folder, then check again.</Hint>
  }

  const renderRetry = () => (
    <Button variant="outline" onClick={load} disabled={isLoading}>
      Check again
    </Button>
  )

  return (
    <Panel aria-live="polite">
      {renderHeader()}
      {renderDependencies()}
      {renderHint()}
      {renderRetry()}
    </Panel>
  )
})
