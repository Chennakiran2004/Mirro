import { useState } from 'react'
import type { ChangeEvent, FormEvent, KeyboardEvent } from 'react'

import { Button } from '@/shared/components'

import type { BoardPerson } from '../../services/commentsService'

import { Footer, Form, Input, MentionChip, MentionRow } from './CommentComposer.styles'

type CommentComposerProps = {
  placeholder: string
  submitLabel: string
  people: BoardPerson[]
  onSubmit: (text: string) => Promise<boolean>
}

export const CommentComposer = (props: CommentComposerProps) => {
  const { placeholder, submitLabel, people, onSubmit } = props

  const [text, setText] = useState('')
  const [isSending, setIsSending] = useState(false)

  const canSend = text.trim().length > 0 && !isSending

  const send = async () => {
    if (!canSend) {
      return
    }

    setIsSending(true)

    const sent = await onSubmit(text.trim())

    if (sent) {
      setText('')
    }

    setIsSending(false)
  }

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setText(event.target.value)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    void send()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    event.stopPropagation()

    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
      event.preventDefault()

      void send()
    }
  }

  const handleMention = (person: BoardPerson) => {
    setText(
      (current) =>
        `${current}${current.endsWith(' ') || current === '' ? '' : ' '}@${person.name} `,
    )
  }

  const renderMentions = () => (
    <MentionRow>
      {people.map((person) => (
        <MentionChip key={person.id} type="button" onClick={() => handleMention(person)}>
          @{person.name}
        </MentionChip>
      ))}
    </MentionRow>
  )

  return (
    <Form onSubmit={handleSubmit}>
      <Input
        aria-label={placeholder}
        placeholder={placeholder}
        value={text}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        maxLength={2000}
      />
      <Footer>
        {renderMentions()}
        <Button type="submit" isLoading={isSending} disabled={!canSend}>
          {submitLabel}
        </Button>
      </Footer>
    </Form>
  )
}
