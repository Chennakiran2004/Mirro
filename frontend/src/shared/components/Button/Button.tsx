import type { ButtonHTMLAttributes, ReactNode } from 'react'

import { StyledButton } from './Button.styles'
import type { ButtonVariant } from './Button.styles'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  children: ReactNode
}

export const Button = (props: ButtonProps) => {
  const { variant = 'accent', type = 'button', children, ...rest } = props

  const renderLabel = () => children

  return (
    <StyledButton $variant={variant} type={type} {...rest}>
      {renderLabel()}
    </StyledButton>
  )
}
