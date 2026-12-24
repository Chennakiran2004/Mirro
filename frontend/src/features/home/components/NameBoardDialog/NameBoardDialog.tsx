import { useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'

import { Button, Dialog, TextField } from '@/shared/components'

import { Actions, Form, Hint } from './NameBoardDialog.styles'

type NameBoardDialogProps = {
  isCreating: boolean
  onCreate: (name: string) => void
  onClose: () => void
}

const maxNameLength = 80

export const NameBoardDialog = (props: NameBoardDialogProps) => {
  const { isCreating, onCreate, onClose } = props

  const [name, setName] = useState('')

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setName(event.target.value)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    onCreate(name.trim())
  }

  return (
    <Dialog title="Name your board" onClose={onClose}>
      <Form onSubmit={handleSubmit}>
        <TextField
          label="Board name (optional)"
          value={name}
          onChange={handleChange}
          placeholder="Untitled board"
          maxLength={maxNameLength}
          autoFocus
        />
        <Hint>You can rename it at any time from the top of the board.</Hint>
        <Actions>
          <Button type="submit" isLoading={isCreating}>
            Create board
          </Button>
        </Actions>
      </Form>
    </Dialog>
  )
}
