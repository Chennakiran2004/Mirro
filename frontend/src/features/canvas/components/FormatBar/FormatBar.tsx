import type { MouseEvent, ReactNode } from 'react'

import type { InlineMarker, LinePrefix } from '../../services/richText'

import { Bar, BarButton, Divider } from './FormatBar.styles'

type FormatBarProps = {
  left: number
  top: number
  onWrap: (marker: InlineMarker) => void
  onPrefix: (prefix: LinePrefix) => void
}

type InlineAction = {
  marker: InlineMarker
  label: string
  content: ReactNode
}

const inlineActions: InlineAction[] = [
  { marker: '**', label: 'Bold', content: <strong>B</strong> },
  { marker: '*', label: 'Italic', content: <em>I</em> },
  { marker: '~~', label: 'Strikethrough', content: <s>S</s> },
]

const prefixActions: Array<{ prefix: LinePrefix; label: string }> = [
  { prefix: '- ', label: 'List' },
  { prefix: '[ ] ', label: 'Checklist' },
]

export const FormatBar = (props: FormatBarProps) => {
  const { left, top, onWrap, onPrefix } = props

  const keepFocus = (event: MouseEvent) => {
    event.preventDefault()
  }

  const renderInline = () =>
    inlineActions.map((action) => (
      <BarButton
        key={action.marker}
        type="button"
        aria-label={action.label}
        title={action.label}
        onMouseDown={keepFocus}
        onClick={() => onWrap(action.marker)}
      >
        {action.content}
      </BarButton>
    ))

  const renderPrefixes = () =>
    prefixActions.map((action) => (
      <BarButton
        key={action.prefix}
        type="button"
        onMouseDown={keepFocus}
        onClick={() => onPrefix(action.prefix)}
      >
        {action.label}
      </BarButton>
    ))

  return (
    <Bar role="toolbar" aria-label="Text format" style={{ left, top }}>
      {renderInline()}
      <Divider />
      {renderPrefixes()}
    </Bar>
  )
}
