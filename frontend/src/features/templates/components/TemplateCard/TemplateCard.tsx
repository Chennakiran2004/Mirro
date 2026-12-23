import type { TemplateEntry } from '../../services/templateLibrary'
import { TemplatePreview } from '../TemplatePreview'

import { Card, Description, Name, PreviewArea, TextArea } from './TemplateCard.styles'

type TemplateCardProps = {
  template: TemplateEntry
  isSelected?: boolean
  isCompact?: boolean
  isDisabled?: boolean
  onPick: (templateId: string) => void
  onOpen?: (templateId: string) => void
}

export const TemplateCard = (props: TemplateCardProps) => {
  const {
    template,
    isSelected = false,
    isCompact = false,
    isDisabled = false,
    onPick,
    onOpen,
  } = props

  const renderPreview = () => (
    <PreviewArea $isCompact={isCompact}>
      <TemplatePreview objects={template.objects} />
    </PreviewArea>
  )

  const renderDescription = () => {
    if (isCompact) {
      return null
    }

    return <Description>{template.description}</Description>
  }

  const renderText = () => (
    <TextArea>
      <Name>{template.name}</Name>
      {renderDescription()}
    </TextArea>
  )

  return (
    <Card
      type="button"
      $isSelected={isSelected}
      aria-pressed={onOpen ? isSelected : undefined}
      aria-label={`${template.name} template`}
      title={template.description}
      disabled={isDisabled}
      onClick={() => onPick(template.id)}
      onDoubleClick={() => onOpen?.(template.id)}
    >
      {renderPreview()}
      {renderText()}
    </Card>
  )
}
