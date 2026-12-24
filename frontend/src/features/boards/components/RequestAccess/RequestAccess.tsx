import { useEffect, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Link } from 'react-router-dom'

import { Button, TextField } from '@/shared/components'
import { getErrorMessage } from '@/shared/lib/apiClient'

import { boardsService } from '../../services/boardsService'
import type { RequestStatus } from '../../services/boardsService'

import { Actions, Card, ErrorText, Form, PlainLink, Text, Title } from './RequestAccess.styles'

type RequestAccessProps = {
  boardId: string
  canRequest: boolean
  returnPath: string
  onGranted: () => void
}

const pollIntervalMs = 5000

export const RequestAccess = (props: RequestAccessProps) => {
  const { boardId, canRequest, returnPath, onGranted } = props

  const [status, setStatus] = useState<RequestStatus>('none')
  const [message, setMessage] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSending, setIsSending] = useState(false)

  useEffect(() => {
    if (!canRequest) {
      return
    }

    let isCurrent = true

    boardsService
      .fetchOwnRequest(boardId)
      .then((current) => {
        if (isCurrent) {
          setStatus(current)
        }
      })
      .catch(() => undefined)

    return () => {
      isCurrent = false
    }
  }, [boardId, canRequest])

  useEffect(() => {
    if (status !== 'pending') {
      return
    }

    const interval = window.setInterval(() => {
      boardsService
        .fetchAccess(boardId)
        .then(() => onGranted())
        .catch(() => undefined)
    }, pollIntervalMs)

    return () => {
      window.clearInterval(interval)
    }
  }, [boardId, status, onGranted])

  const handleMessageChange = (event: ChangeEvent<HTMLInputElement>) => {
    setMessage(event.target.value)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setIsSending(true)

    try {
      await boardsService.requestAccess(boardId, message.trim())
      setStatus('pending')
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setIsSending(false)
    }
  }

  const renderError = () => {
    if (!error) {
      return null
    }

    return <ErrorText role="alert">{error}</ErrorText>
  }

  const renderSignIn = () => (
    <>
      <Text>This board is private. Sign in so the owner knows who is asking for access.</Text>
      <Actions>
        <PlainLink to="/login" state={{ from: returnPath }} $primary>
          Sign in
        </PlainLink>
        <PlainLink to="/register" state={{ from: returnPath }}>
          Create an account
        </PlainLink>
      </Actions>
    </>
  )

  const renderPending = () => (
    <>
      <Text role="status">
        Your request was sent. This page opens the board as soon as the owner lets you in.
      </Text>
      <Actions>
        <Link to="/boards">Back to my boards</Link>
      </Actions>
    </>
  )

  const renderForm = () => (
    <Form onSubmit={handleSubmit}>
      <Text>This board is private. Ask the owner to let you in.</Text>
      <TextField
        label="Message (optional)"
        value={message}
        onChange={handleMessageChange}
        placeholder="Say who you are"
        maxLength={200}
      />
      {renderError()}
      <Actions>
        <Button type="submit" isLoading={isSending}>
          Request access
        </Button>
        <Link to="/boards">Back to my boards</Link>
      </Actions>
    </Form>
  )

  const renderBody = () => {
    if (!canRequest) {
      return renderSignIn()
    }

    return status === 'pending' ? renderPending() : renderForm()
  }

  return (
    <Card>
      <Title>You need access to this board</Title>
      {renderBody()}
    </Card>
  )
}
