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

  ${({ theme }) => theme.media.phone} {
    left: 0;
    right: 0;
    top: auto;
    bottom: 0;
    z-index: 6;
    transform: none;
    flex-direction: row;
    padding: ${({ theme }) => theme.space.sm};
    border-radius: 0;
    overflow-x: auto;
  }
`

export const ToolSlot = styled.div<{ $showTooltip: boolean }>`
  position: relative;

  ${({ theme }) => theme.media.phone} {
    position: static;
    flex: none;
  }

  &:hover > span,
  &:focus-within > span {
    display: ${({ $showTooltip }) => ($showTooltip ? 'inline-flex' : 'none')};
  }
`

export const Tooltip = styled.span`
  position: absolute;
  left: calc(100% + ${({ theme }) => theme.space.md});
  top: 50%;
  z-index: 7;
  transform: translateY(-50%);
  display: none;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  padding: 6px ${({ theme }) => theme.space.md};
  background: ${({ theme }) => theme.colors.ink};
  color: ${({ theme }) => theme.colors.onInk};
  border-radius: ${({ theme }) => theme.radii.md};
  box-shadow: ${({ theme }) => theme.shadows.hard};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  white-space: nowrap;
  pointer-events: none;

  ${({ theme }) => theme.media.phone} {
    display: none !important;
  }
`

export const Shortcut = styled.kbd`
  padding: 1px 6px;
  border: 1px solid ${({ theme }) => theme.colors.borderOnInk};
  border-radius: ${({ theme }) => theme.radii.sm};
  color: ${({ theme }) => theme.colors.mutedOnInk};
  font-family: inherit;
  font-size: ${({ theme }) => theme.fontSizes.xs};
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

export const FileInput = styled.input`
  display: none;
`
