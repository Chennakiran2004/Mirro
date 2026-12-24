import type { ButtonHTMLAttributes, ReactNode } from 'react'

import { Spinner } from '../Spinner'

import { StyledButton } from './Button.styles'
import type { ButtonVariant } from './Button.styles'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  isLoading?: boolean
  children: ReactNode
}

export const Button = (props: ButtonProps) => {
  const {
    variant = 'accent',
    type = 'button',
    isLoading = false,
    disabled,
    children,
    ...rest
  } = props

  const renderSpinner = () => (isLoading ? <Spinner /> : null)

  const renderLabel = () => children

  return (
    <StyledButton
      $variant={variant}
      $loading={isLoading}
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      {...rest}
    >
      {renderSpinner()}
      {renderLabel()}
    </StyledButton>
  )
}
