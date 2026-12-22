import { useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'

import { Button, TextField } from '@/shared/components'

import { FieldSlot, Form, SubmitSlot } from './CreateBoardForm.styles'

type CreateBoardFormProps = {
  isCreating: boolean
  onCreate: (name: string) => Promise<boolean>
}

export const CreateBoardForm = (props: CreateBoardFormProps) => {
  const { isCreating, onCreate } = props

  const [name, setName] = useState('')

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setName(event.target.value)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const created = await onCreate(name.trim())

    if (created) {
      setName('')
    }
  }

  const renderField = () => (
    <FieldSlot>
      <TextField
        label="New board name"
        value={name}
        onChange={handleChange}
        placeholder="Q1 planning"
        maxLength={80}
        required
      />
    </FieldSlot>
  )

  const renderSubmit = () => (
    <SubmitSlot>
      <Button type="submit" disabled={isCreating || name.trim().length === 0}>
        Create board
      </Button>
    </SubmitSlot>
  )

  return (
    <Form onSubmit={handleSubmit}>
      {renderField()}
      {renderSubmit()}
    </Form>
  )
}
