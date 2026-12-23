import { observer } from 'mobx-react-lite'
import { useEffect, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { useLocation } from 'react-router-dom'

import { Button, TextField } from '@/shared/components'

import { useAuthStore } from '../../providers/AuthProvider'

import { Card, ErrorText, Footer, FooterLink, Heading } from './AuthForm.styles'

type AuthFormProps = {
  mode: 'login' | 'register'
  onSuccess: () => void
}

type FormValues = {
  name: string
  email: string
  password: string
}

const copy = {
  login: {
    heading: 'Sign in',
    submit: 'Sign in',
    footer: 'New to Mirro?',
    footerLink: 'Create an account',
    footerPath: '/register',
  },
  register: {
    heading: 'Create your account',
    submit: 'Create account',
    footer: 'Already have an account?',
    footerLink: 'Sign in',
    footerPath: '/login',
  },
}

export const AuthForm = observer((props: AuthFormProps) => {
  const { mode, onSuccess } = props

  const authStore = useAuthStore()

  const location = useLocation()

  const { error, isSubmitting, clearError } = authStore

  const [values, setValues] = useState<FormValues>({ name: '', email: '', password: '' })

  const text = copy[mode]

  useEffect(() => {
    clearError()
  }, [mode, clearError])

  const handleChange = (field: keyof FormValues) => (event: ChangeEvent<HTMLInputElement>) => {
    setValues((current) => ({ ...current, [field]: event.target.value }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const succeeded =
      mode === 'login'
        ? await authStore.login({ email: values.email, password: values.password })
        : await authStore.register(values)

    if (succeeded) {
      onSuccess()
    }
  }

  const renderNameField = () => {
    if (mode !== 'register') {
      return null
    }

    return (
      <TextField
        label="Name"
        name="name"
        autoComplete="name"
        value={values.name}
        onChange={handleChange('name')}
        required
        maxLength={40}
      />
    )
  }

  const renderFields = () => (
    <>
      {renderNameField()}
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        value={values.email}
        onChange={handleChange('email')}
        required
      />
      <TextField
        label="Password"
        name="password"
        type="password"
        autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
        value={values.password}
        onChange={handleChange('password')}
        required
        minLength={mode === 'register' ? 8 : undefined}
      />
    </>
  )

  const renderError = () => {
    if (!error) {
      return null
    }

    return <ErrorText role="alert">{error}</ErrorText>
  }

  const renderFooter = () => (
    <Footer>
      {text.footer}{' '}
      <FooterLink to={text.footerPath} state={location.state}>
        {text.footerLink}
      </FooterLink>
    </Footer>
  )

  return (
    <Card onSubmit={handleSubmit}>
      <Heading>{text.heading}</Heading>
      {renderFields()}
      {renderError()}
      <Button type="submit" disabled={isSubmitting}>
        {text.submit}
      </Button>
      {renderFooter()}
    </Card>
  )
})
