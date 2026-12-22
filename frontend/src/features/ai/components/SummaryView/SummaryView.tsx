import { Button } from '@/shared/components'

import type { BoardSummary } from '../../services/aiService'

import { Group, GroupTitle, Lead, List, Wrapper } from './SummaryView.styles'

type SummaryViewProps = {
  summary: BoardSummary
  canInsert: boolean
  onInsert: (text: string) => void
}

type Section = {
  title: string
  items: string[]
}

const buildSections = (summary: BoardSummary): Section[] =>
  [
    { title: 'Discussion points', items: summary.discussionPoints },
    { title: 'Decisions', items: summary.decisions },
    { title: 'Open questions', items: summary.openQuestions },
    { title: 'Action items', items: summary.actionItems },
    { title: 'Next steps', items: summary.nextSteps },
  ].filter((section) => section.items.length > 0)

const toPlainText = (summary: BoardSummary) => {
  const sections = buildSections(summary).map(
    (section) => `${section.title}\n${section.items.map((item) => `- ${item}`).join('\n')}`,
  )

  return [summary.summary, ...sections].join('\n\n')
}

export const SummaryView = (props: SummaryViewProps) => {
  const { summary, canInsert, onInsert } = props

  const renderSection = (section: Section) => (
    <Group key={section.title}>
      <GroupTitle>{section.title}</GroupTitle>
      <List>
        {section.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </List>
    </Group>
  )

  const renderInsert = () => {
    if (!canInsert) {
      return null
    }

    return (
      <Button variant="outline" onClick={() => onInsert(toPlainText(summary))}>
        Insert on board
      </Button>
    )
  }

  return (
    <Wrapper aria-label="Board summary">
      <Lead>{summary.summary}</Lead>
      {buildSections(summary).map(renderSection)}
      {renderInsert()}
    </Wrapper>
  )
}
