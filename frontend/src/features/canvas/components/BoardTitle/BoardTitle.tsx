import { useState } from 'react'
import type { ChangeEvent, KeyboardEvent } from 'react'

import { StaticTitle, TitleButton, TitleInput, TitleText } from './BoardTitle.styles'

type BoardTitleProps = {
  name: string
  canRename: boolean
  onRename: (name: string) => void
}

const maxNameLength = 80

export const BoardTitle = (props: BoardTitleProps) => {
  const { name, canRename, onRename } = props

  const [draft, setDraft] = useState<string | null>(null)

  const startEditing = () => {
    setDraft(name)
  }

  const commit = () => {
    const nextName = draft?.trim() ?? ''

    setDraft(null)

    if (nextName.length > 0 && nextName !== name) {
      onRename(nextName)
    }
  }

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setDraft(event.target.value)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    event.stopPropagation()

    if (event.key === 'Enter') {
      commit()
    }

    if (event.key === 'Escape') {
      setDraft(null)
    }
  }

  const renderIcon = () => (
    <svg
      aria-hidden="true"
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="M2 14l1-4 8-8 3 3-8 8z" />
    </svg>
  )

  if (!canRename) {
    return <StaticTitle>{name}</StaticTitle>
  }

  if (draft !== null) {
    return (
      <TitleInput
        aria-label="Board name"
        value={draft}
        maxLength={maxNameLength}
        autoFocus
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onBlur={commit}
        onFocus={(event) => event.target.select()}
      />
    )
  }

  return (
    <TitleButton
      type="button"
      title="Rename board"
      aria-label={`Rename board, currently ${name}`}
      onClick={startEditing}
    >
      <TitleText>{name}</TitleText>
      {renderIcon()}
    </TitleButton>
  )
}
