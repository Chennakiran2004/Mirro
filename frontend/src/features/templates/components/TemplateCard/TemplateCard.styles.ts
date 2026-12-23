import styled from 'styled-components'

export const Card = styled.button<{ $isSelected: boolean }>`
  display: flex;
  flex-direction: column;
  padding: 0;
  overflow: hidden;
  background: ${({ theme }) => theme.colors.paper};
  color: ${({ theme }) => theme.colors.ink};
  border: ${({ theme }) => theme.borders.ink};
  border-radius: ${({ theme }) => theme.radii.md};
  box-shadow: ${({ theme, $isSelected }) =>
    $isSelected ? `3px 3px 0 ${theme.colors.accent}` : 'none'};
  outline: ${({ theme, $isSelected }) => ($isSelected ? `2px solid ${theme.colors.accent}` : 'none')};
  font-family: inherit;
  text-align: left;
  cursor: pointer;

  &:hover:not(:disabled) {
    box-shadow: ${({ theme, $isSelected }) =>
      $isSelected ? `3px 3px 0 ${theme.colors.accent}` : theme.shadows.hard};
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`

export const PreviewArea = styled.span<{ $isCompact: boolean }>`
  display: block;
  width: 100%;
  height: ${({ $isCompact }) => ($isCompact ? '84px' : '112px')};
  padding: ${({ theme }) => theme.space.sm};
  background: ${({ theme }) => theme.colors.surfaceHover};
  border-bottom: ${({ theme }) => theme.borders.ink};
`

export const TextArea = styled.span`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.xs};
  padding: ${({ theme }) => theme.space.md};
`

export const Name = styled.span`
  font-size: ${({ theme }) => theme.fontSizes.md};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
`

export const Description = styled.span`
  font-size: ${({ theme }) => theme.fontSizes.sm};
  line-height: 1.35;
  color: ${({ theme }) => theme.colors.muted};
`
