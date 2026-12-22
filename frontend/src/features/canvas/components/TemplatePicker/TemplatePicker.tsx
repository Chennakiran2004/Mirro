import { boardTemplates } from '../../services/boardTemplates'
import type { BoardTemplate, BoardTemplateId } from '../../services/boardTemplates'

import { Card, Hint, Option, OptionName, OptionText, Options, Title } from './TemplatePicker.styles'

type TemplatePickerProps = {
  onPick: (templateId: BoardTemplateId) => void
}

export const TemplatePicker = (props: TemplatePickerProps) => {
  const { onPick } = props

  const renderOption = (template: BoardTemplate) => (
    <Option key={template.id} type="button" onClick={() => onPick(template.id)}>
      <OptionName>{template.name}</OptionName>
      <OptionText>{template.description}</OptionText>
    </Option>
  )

  return (
    <Card>
      <Title>Start with a template</Title>
      <Options>{boardTemplates.map(renderOption)}</Options>
      <Hint>Or pick a tool on the left, then click the board to add it.</Hint>
    </Card>
  )
}
