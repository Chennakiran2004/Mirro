import { observer } from 'mobx-react-lite'
import { useEffect, useState } from 'react'
import type { ChangeEvent, KeyboardEvent } from 'react'

import { Button, SidePanel } from '@/shared/components'

import { AiStore } from '../../store/AiStore'
import { JobCard } from '../JobCard'
import { SummaryView } from '../SummaryView'

import { ErrorText, Hint, JobList, PromptInput, Section, SectionTitle } from './AiPanel.styles'

type Point = {
  x: number
  y: number
}

type AiPanelProps = {
  boardId: string
  canUse: boolean
  isGuest: boolean
  selectedNoteIds: string[]
  getDiagramOrigin: () => Point
  subscribeToChanges: (onChange: () => void) => () => void
  onInsertText: (text: string) => void
  onClose: () => void
}

const minimumNotes = 2

const guestAiRuns = 3

export const AiPanel = observer((props: AiPanelProps) => {
  const {
    boardId,
    canUse,
    isGuest,
    selectedNoteIds,
    getDiagramOrigin,
    subscribeToChanges,
    onInsertText,
    onClose,
  } = props

  const [store] = useState(() => new AiStore(boardId))
  const [prompt, setPrompt] = useState('')

  const { jobs, latestSummary, error, isStarting, startingKind, undoingJobId } = store

  const canCluster = canUse && !isStarting && selectedNoteIds.length >= minimumNotes
  const canDraw = canUse && !isStarting && prompt.trim().length >= 3

  useEffect(() => {
    void store.load()

    const unsubscribe = subscribeToChanges(() => {
      void store.load()
    })

    return () => {
      unsubscribe()
      store.dispose()
    }
  }, [store, subscribeToChanges])

  const handlePromptChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setPrompt(event.target.value)
  }

  const handlePromptKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    event.stopPropagation()
  }

  const handleDiagram = async () => {
    const started = await store.diagram(prompt.trim(), getDiagramOrigin())

    if (started) {
      setPrompt('')
    }
  }

  const renderAccessHint = () => {
    if (canUse && isGuest) {
      return <Hint>Guests get {guestAiRuns} free AI runs. Sign in for more.</Hint>
    }

    if (canUse) {
      return null
    }

    return <Hint>Sign in with editor access to use the AI facilitator.</Hint>
  }

  const renderCluster = () => (
    <Section>
      <SectionTitle>Cluster sticky notes</SectionTitle>
      <Hint>
        {selectedNoteIds.length} sticky {selectedNoteIds.length === 1 ? 'note' : 'notes'} selected.
        Select two or more, and they are grouped into labelled frames.
      </Hint>
      <Button
        isLoading={startingKind === 'cluster'}
        disabled={!canCluster}
        onClick={() => void store.cluster(selectedNoteIds)}
      >
        Cluster selected notes
      </Button>
    </Section>
  )

  const renderDiagram = () => (
    <Section>
      <SectionTitle>Text to diagram</SectionTitle>
      <PromptInput
        aria-label="Describe the diagram"
        placeholder="System architecture for a URL shortener"
        value={prompt}
        onChange={handlePromptChange}
        onKeyDown={handlePromptKeyDown}
        maxLength={1000}
        disabled={!canUse}
      />
      <Button
        isLoading={startingKind === 'diagram'}
        disabled={!canDraw}
        onClick={() => void handleDiagram()}
      >
        Generate diagram
      </Button>
    </Section>
  )

  const renderSummaryResult = () => {
    if (!latestSummary) {
      return null
    }

    return <SummaryView summary={latestSummary} canInsert={canUse} onInsert={onInsertText} />
  }

  const renderSummary = () => (
    <Section>
      <SectionTitle>Board summary</SectionTitle>
      <Button
        isLoading={startingKind === 'summary'}
        disabled={!canUse || isStarting}
        onClick={() => void store.summarize()}
      >
        Summarise this board
      </Button>
      {renderSummaryResult()}
    </Section>
  )

  const renderError = () => {
    if (!error) {
      return null
    }

    return <ErrorText role="alert">{error}</ErrorText>
  }

  const renderJobs = () => {
    if (jobs.length === 0) {
      return null
    }

    return (
      <Section>
        <SectionTitle>Recent AI operations</SectionTitle>
        <JobList>
          {jobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              canUndo={canUse}
              isUndoing={undoingJobId === job.id}
              onUndo={(jobId) => void store.undo(jobId)}
            />
          ))}
        </JobList>
      </Section>
    )
  }

  return (
    <SidePanel title="AI facilitator" onClose={onClose}>
      {renderAccessHint()}
      {renderError()}
      {renderCluster()}
      {renderDiagram()}
      {renderSummary()}
      {renderJobs()}
    </SidePanel>
  )
})
