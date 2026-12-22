import { useLocation } from 'react-router-dom'

import { Dialog } from '@/shared/components'

import { Actions, LoginLink, RegisterLink, Text } from './SignInPrompt.styles'

type SignInPromptProps = {
  title: string
  text: string
  onClose: () => void
}

export const SignInPrompt = (props: SignInPromptProps) => {
  const { title, text, onClose } = props

  const location = useLocation()

  const returnState = { from: `${location.pathname}${location.search}` }

  const renderActions = () => (
    <Actions>
      <RegisterLink to="/register" state={returnState}>
        Create a free account
      </RegisterLink>
      <LoginLink to="/login" state={returnState}>
        Sign in
      </LoginLink>
    </Actions>
  )

  return (
    <Dialog title={title} onClose={onClose}>
      <Text>{text}</Text>
      {renderActions()}
    </Dialog>
  )
}
