import { useLocation, useNavigate } from 'react-router-dom'

import { TopBar } from '@/shared/components'

import { AuthForm } from '../components/AuthForm'

import { Content, Page } from './AuthPage.styles'

type AuthPageProps = {
  mode: 'login' | 'register'
}

type LocationState = {
  from?: string
}

export const AuthPage = (props: AuthPageProps) => {
  const { mode } = props

  const navigate = useNavigate()

  const location = useLocation()

  const destination = (location.state as LocationState | null)?.from ?? '/boards'

  const handleSuccess = () => {
    navigate(destination, { replace: true })
  }

  const renderForm = () => <AuthForm mode={mode} onSuccess={handleSuccess} />

  return (
    <Page>
      <TopBar title="Mirro" subtitle="Collaborative whiteboard" />
      <Content>{renderForm()}</Content>
    </Page>
  )
}
