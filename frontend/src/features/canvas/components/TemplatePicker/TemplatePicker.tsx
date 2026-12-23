import { useMemo } from 'react'

import { TemplateCard, templateLibrary } from '@/features/templates'
import type { TemplateEntry } from '@/features/templates'

import { BrowseButton, Card, Header, Hint, Options, Title } from './TemplatePicker.styles'

type TemplatePickerProps = {
  onPick: (templateId: string) => void
  onBrowse: () => void
}

export const TemplatePicker = (props: TemplatePickerProps) => {
  const { onPick, onBrowse } = props

  const templates = useMemo(() => templateLibrary.featured(), [])

  const renderOption = (template: TemplateEntry) => (
    <TemplateCard key={template.id} template={template} isCompact onPick={onPick} />
  )

  const renderHeader = () => (
    <Header>
      <Title>Start with a template</Title>
      <BrowseButton type="button" onClick={onBrowse}>
        Browse all templates
      </BrowseButton>
    </Header>
  )

  return (
    <Card>
      {renderHeader()}
      <Options>{templates.map(renderOption)}</Options>
      <Hint>Or pick a tool on the left, then click the board to add it.</Hint>
    </Card>
  )
}
