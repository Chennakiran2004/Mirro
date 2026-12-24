import styled from 'styled-components'

export const Hint = styled.div<{ $ready: boolean }>`
  position: absolute;
  left: 50%;
  bottom: ${({ theme }) => theme.space.lg};
  z-index: 4;
  transform: translateX(-50%);
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.lg};
  background: ${({ theme, $ready }) => ($ready ? theme.colors.accent : theme.colors.paper)};
  color: ${({ theme, $ready }) => ($ready ? theme.colors.onAccent : theme.colors.ink)};
  border: ${({ theme }) => theme.borders.ink};
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  white-space: nowrap;
  pointer-events: none;

  ${({ theme }) => theme.media.phone} {
    bottom: 76px;
    max-width: calc(100% - ${({ theme }) => theme.space.lg});
    white-space: normal;
    text-align: center;
  }
`
