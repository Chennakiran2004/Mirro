import type { InputHTMLAttributes } from 'react'

import { Field, Input } from './TextField.styles'

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
}

export const TextField = (props: TextFieldProps) => {
  const { label, ...inputProps } = props

  const renderLabel = () => <span>{label}</span>

  const renderInput = () => <Input {...inputProps} />

  return (
    <Field>
      {renderLabel()}
      {renderInput()}
    </Field>
  )
}
