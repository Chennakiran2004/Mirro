import { Button } from '@/shared/components'

import type { AiJob, AiJobStatus, AiJobType } from '../../services/aiService'

import { Body, Card, Status, Title } from './JobCard.styles'
import type { JobTone } from './JobCard.styles'

type JobCardProps = {
  job: AiJob
  canUndo: boolean
  isUndoing: boolean
  onUndo: (jobId: string) => void
}

const titles: Record<AiJobType, string> = {
  CLUSTER: 'Cluster notes',
  DIAGRAM: 'Generate diagram',
  SUMMARIZE: 'Summarise board',
}

const statusLabels: Record<AiJobStatus, string> = {
  QUEUED: 'Queued',
  RUNNING: 'Running',
  DONE: 'Done',
  FAILED: 'Failed',
}

const tones: Record<AiJobStatus, JobTone> = {
  QUEUED: 'neutral',
  RUNNING: 'neutral',
  DONE: 'success',
  FAILED: 'danger',
}

export const JobCard = (props: JobCardProps) => {
  const { job, canUndo, isUndoing, onUndo } = props

  const describeStatus = () => {
    if (job.isUndone) {
      return 'Undone'
    }

    if (job.status === 'FAILED' && job.error) {
      return `Failed: ${job.error}`
    }

    if (job.status === 'RUNNING' && job.attempts > 1) {
      return `Running, attempt ${job.attempts}`
    }

    return statusLabels[job.status]
  }

  const renderStatus = () => (
    <Status $tone={job.isUndone ? 'neutral' : tones[job.status]}>{describeStatus()}</Status>
  )

  const renderUndo = () => {
    if (!canUndo || !job.canUndo) {
      return null
    }

    return (
      <Button variant="outline" isLoading={isUndoing} onClick={() => onUndo(job.id)}>
        Undo
      </Button>
    )
  }

  return (
    <Card>
      <Body>
        <Title>{titles[job.type]}</Title>
        {renderStatus()}
      </Body>
      {renderUndo()}
    </Card>
  )
}
