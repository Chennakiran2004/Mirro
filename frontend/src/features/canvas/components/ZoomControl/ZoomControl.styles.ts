import styled from 'styled-components'

export const Control = styled.div`
  position: absolute;
  left: ${({ theme }) => theme.space.lg};
  bottom: ${({ theme }) => theme.space.lg};
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
  padding: ${({ theme }) => theme.space.xs};
  background: ${({ theme }) => theme.colors.ink};
  color: ${({ theme }) => theme.colors.onInk};
  border-radius: ${({ theme }) => theme.radii.md};

  ${({ theme }) => theme.media.phone} {
    left: ${({ theme }) => theme.space.sm};
    bottom: 68px;
  }
`

export const StepButton = styled.button`
  width: ${({ theme }) => theme.sizes.control};
  height: ${({ theme }) => theme.sizes.control};
  border: none;
  border-radius: ${({ theme }) => theme.radii.md};
  background: transparent;
  color: inherit;
  font-size: 18px;
  cursor: pointer;

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.colors.inkHover};
  }

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`

export const LevelButton = styled.button`
  min-width: 56px;
  height: ${({ theme }) => theme.sizes.control};
  border: none;
  border-radius: ${({ theme }) => theme.radii.md};
  background: transparent;
  color: inherit;
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  cursor: pointer;

  &:hover {
    background: ${({ theme }) => theme.colors.inkHover};
  }
`

export const HelpButton = styled.button`
  width: ${({ theme }) => theme.sizes.control};
  height: ${({ theme }) => theme.sizes.control};
  border: none;
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.accent};
  color: ${({ theme }) => theme.colors.onAccent};
  font-size: 18px;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  cursor: pointer;
`
