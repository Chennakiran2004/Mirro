import type { InputHTMLAttributes, ReactNode } from 'react'

import { Adornment, Field, Input, InputRow } from './TextField.styles'

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  adornment?: ReactNode
}

export const TextField = (props: TextFieldProps) => {
  const { label, adornment, ...inputProps } = props

  const renderLabel = () => <span>{label}</span>

  const renderInput = () => {
    if (!adornment) {
      return <Input {...inputProps} />
    }

    return (
      <InputRow>
        <Input $hasAdornment {...inputProps} />
        <Adornment>{adornment}</Adornment>
      </InputRow>
    )
  }

  return (
    <Field>
      {renderLabel()}
      {renderInput()}
    </Field>
  )
}
