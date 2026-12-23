import styled from 'styled-components'

export const Popover = styled.div`
  position: absolute;
  left: calc(100% + ${({ theme }) => theme.space.sm});
  bottom: 0;
  z-index: 6;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.sm};
  width: 248px;
  padding: ${({ theme }) => theme.space.md};
  background: ${({ theme }) => theme.colors.ink};
  color: ${({ theme }) => theme.colors.onInk};
  border-radius: ${({ theme }) => theme.radii.md};
  box-shadow: ${({ theme }) => theme.shadows.hard};

  ${({ theme }) => theme.media.phone} {
    position: fixed;
    left: ${({ theme }) => theme.space.sm};
    right: ${({ theme }) => theme.space.sm};
    top: auto;
    bottom: 68px;
    width: auto;
    max-height: 50vh;
    overflow-y: auto;
  }
`

export const Heading = styled.span`
  font-size: ${({ theme }) => theme.fontSizes.xs};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  color: ${({ theme }) => theme.colors.mutedOnInk};
`

export const Row = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.space.sm};
`

export const ColorButton = styled.button<{ $color: string; $active: boolean }>`
  width: 32px;
  height: 32px;
  border: 2px solid ${({ theme }) => theme.colors.onInk};
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ $color }) => $color};
  outline: ${({ theme, $active }) => ($active ? `2px solid ${theme.colors.accent}` : 'none')};
  outline-offset: 2px;
  cursor: pointer;
`

export const WidthButton = styled.button<{ $active: boolean }>`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  height: ${({ theme }) => theme.sizes.control};
  border: none;
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme, $active }) => ($active ? theme.colors.accent : theme.colors.inkHover)};
  color: ${({ theme, $active }) => ($active ? theme.colors.onAccent : theme.colors.onInk)};
  cursor: pointer;
`

export const WidthLine = styled.span<{ $height: number }>`
  width: 28px;
  height: ${({ $height }) => $height}px;
  background: currentColor;
  border-radius: ${({ theme }) => theme.radii.pill};
`

export const ModeButton = styled.button<{ $active: boolean }>`
  flex: 1;
  height: ${({ theme }) => theme.sizes.control};
  padding: 0 ${({ theme }) => theme.space.xs};
  border: none;
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme, $active }) => ($active ? theme.colors.accent : theme.colors.inkHover)};
  color: ${({ theme, $active }) => ($active ? theme.colors.onAccent : theme.colors.onInk)};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  cursor: pointer;
`
