import styled from 'styled-components'

export const AddButton = styled.button`
  position: absolute;
  z-index: 4;
  transform: translateY(-50%);
  width: 32px;
  height: 32px;
  border: ${({ theme }) => theme.borders.ink};
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.accent};
  color: ${({ theme }) => theme.colors.onAccent};
  font-family: inherit;
  font-size: ${({ theme }) => theme.fontSizes.lg};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  line-height: 1;
  cursor: pointer;
`

export const Hint = styled.div`
  position: absolute;
  left: 50%;
  bottom: ${({ theme }) => theme.space.lg};
  z-index: 4;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.lg};
  background: ${({ theme }) => theme.colors.paper};
  border: ${({ theme }) => theme.borders.ink};
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  white-space: nowrap;
  pointer-events: none;

  strong:not(:first-child) {
    margin-left: ${({ theme }) => theme.space.md};
  }
`
