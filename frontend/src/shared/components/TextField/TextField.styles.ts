import styled from 'styled-components'

export const Field = styled.label`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.xs};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }) => theme.fontWeights.medium};
`

export const Input = styled.input<{ $hasAdornment?: boolean }>`
  width: 100%;
  box-sizing: border-box;
  height: ${({ theme }) => theme.sizes.control};
  padding: 0 ${({ theme }) => theme.space.md};
  padding-right: ${({ theme, $hasAdornment }) => ($hasAdornment ? '44px' : theme.space.md)};
  background: ${({ theme }) => theme.colors.paper};
  color: ${({ theme }) => theme.colors.ink};
  border: ${({ theme }) => theme.borders.ink};
  border-radius: ${({ theme }) => theme.radii.md};
  font-family: inherit;
  font-size: ${({ theme }) => theme.fontSizes.md};

  &::placeholder {
    color: ${({ theme }) => theme.colors.muted};
  }
`

export const InputRow = styled.div`
  position: relative;
  display: flex;
`

export const Adornment = styled.span`
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  padding-right: ${({ theme }) => theme.space.xs};
`
