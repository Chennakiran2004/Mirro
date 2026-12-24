import { useState } from 'react'
import type { InputHTMLAttributes } from 'react'

import { TextField } from '../TextField'

import { ToggleButton } from './PasswordField.styles'

type PasswordFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  label: string
}

const eyePath = 'M2 10s3-5.5 8-5.5S18 10 18 10s-3 5.5-8 5.5S2 10 2 10z'

const slashPath = 'M3.5 3.5l13 13'

export const PasswordField = (props: PasswordFieldProps) => {
  const { label, ...inputProps } = props

  const [isShown, setIsShown] = useState(false)

  const toggleLabel = isShown ? 'Hide password' : 'Show password'

  const renderSlash = () => (isShown ? <path d={slashPath} /> : null)

  const renderToggle = () => (
    <ToggleButton
      type="button"
      aria-label={toggleLabel}
      aria-pressed={isShown}
      title={toggleLabel}
      onClick={() => setIsShown((current) => !current)}
    >
      <svg
        aria-hidden="true"
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={eyePath} />
        <circle cx="10" cy="10" r="2.4" />
        {renderSlash()}
      </svg>
    </ToggleButton>
  )

  return (
    <TextField
      label={label}
      type={isShown ? 'text' : 'password'}
      adornment={renderToggle()}
      {...inputProps}
    />
  )
}
