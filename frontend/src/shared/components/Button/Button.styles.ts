import styled, { css } from 'styled-components'

export type ButtonVariant = 'accent' | 'outline' | 'outlineOnInk'

const variantStyles = {
  accent: css`
    background: ${({ theme }) => theme.colors.accent};
    color: ${({ theme }) => theme.colors.onAccent};
    border: 1.5px solid ${({ theme }) => theme.colors.accent};
  `,
  outline: css`
    background: ${({ theme }) => theme.colors.paper};
    color: ${({ theme }) => theme.colors.ink};
    border: ${({ theme }) => theme.borders.ink};

    &:hover {
      background: ${({ theme }) => theme.colors.surfaceHover};
    }
  `,
  outlineOnInk: css`
    background: transparent;
    color: ${({ theme }) => theme.colors.onInk};
    border: 1px solid ${({ theme }) => theme.colors.borderOnInk};

    &:hover {
      background: ${({ theme }) => theme.colors.inkHover};
    }
  `,
}

export const StyledButton = styled.button<{ $variant: ButtonVariant; $loading: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.space.sm};
  height: 36px;
  padding: 0 ${({ theme }) => theme.space.lg};
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: ${({ theme }) => theme.fontSizes.md};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  text-decoration: none;
  cursor: pointer;

  &:disabled {
    opacity: ${({ $loading }) => ($loading ? 0.85 : 0.5)};
    cursor: ${({ $loading }) => ($loading ? 'progress' : 'not-allowed')};
  }

  ${({ $variant }) => variantStyles[$variant]}
`
