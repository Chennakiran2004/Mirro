import styled from 'styled-components'

export const Rail = styled.nav`
  position: absolute;
  left: ${({ theme }) => theme.space.lg};
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.xs};
  padding: ${({ theme }) => theme.space.xs};
  background: ${({ theme }) => theme.colors.ink};
  border-radius: ${({ theme }) => theme.radii.md};
`

export const ToolButton = styled.button<{ $active: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  width: ${({ theme }) => theme.sizes.control};
  height: ${({ theme }) => theme.sizes.control};
  border: none;
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme, $active }) => ($active ? theme.colors.accent : 'transparent')};
  color: ${({ theme, $active }) => ($active ? theme.colors.onAccent : theme.colors.onInk)};
  cursor: pointer;

  &:hover {
    background: ${({ theme, $active }) => ($active ? theme.colors.accent : theme.colors.inkHover)};
  }
`
