import type { ReactNode } from 'react'
import { ThemeProvider } from 'styled-components'

import { AuthProvider } from '@/features/auth'
import { GlobalStyle, theme } from '@/shared/theme'

type AppProvidersProps = {
  children: ReactNode
}

export const AppProviders = (props: AppProvidersProps) => {
  const { children } = props

  return (
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      <AuthProvider>{children}</AuthProvider>
    </ThemeProvider>
  )
}
