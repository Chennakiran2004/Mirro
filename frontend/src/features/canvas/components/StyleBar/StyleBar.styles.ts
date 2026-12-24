import styled from 'styled-components'

export const Bar = styled.div.attrs<{ $left: number; $top: number }>(({ $left, $top }) => ({
  style: { left: $left, top: $top },
}))<{ $left: number; $top: number }>`
  position: absolute;
  z-index: 4;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
  padding: ${({ theme }) => theme.space.xs};
  background: ${({ theme }) => theme.colors.ink};
  color: ${({ theme }) => theme.colors.onInk};
  border-radius: ${({ theme }) => theme.radii.md};
  box-shadow: ${({ theme }) => theme.shadows.hard};
  white-space: nowrap;

  ${({ theme }) => theme.media.phone} {
    max-width: calc(100% - ${({ theme }) => theme.space.lg});
    flex-wrap: wrap;
    justify-content: center;
  }
`

export const Group = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  gap: 2px;
`

export const Divider = styled.span`
  width: 1px;
  height: 24px;
  margin: 0 ${({ theme }) => theme.space.xs};
  background: ${({ theme }) => theme.colors.borderOnInk};
`

export const BarButton = styled.button<{ $active?: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-width: 36px;
  height: 36px;
  padding: 0 ${({ theme }) => theme.space.sm};
  border: none;
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme, $active }) => ($active ? theme.colors.accent : 'transparent')};
  color: ${({ theme, $active }) => ($active ? theme.colors.onAccent : theme.colors.onInk)};
  font-family: inherit;
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  cursor: pointer;

  &:hover:not(:disabled) {
    background: ${({ theme, $active }) => ($active ? theme.colors.accent : theme.colors.inkHover)};
  }

  &:disabled {
    opacity: 0.4;
    cursor: default;
  }
`

export const Chip = styled.span<{ $color: string; $ring?: boolean }>`
  width: 18px;
  height: 18px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ $color, $ring, theme }) => ($ring ? theme.colors.paper : $color)};
  border: ${({ $color, $ring }) => ($ring ? `4px solid ${$color}` : 'none')};
  box-shadow: 0 0 0 1.5px ${({ theme }) => theme.colors.onInk};
`

export const SizeValue = styled.span`
  min-width: 26px;
  text-align: center;
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
`

export const Palette = styled.div`
  position: absolute;
  left: 0;
  top: calc(100% + ${({ theme }) => theme.space.sm});
  display: grid;
  grid-template-columns: repeat(4, 32px);
  gap: ${({ theme }) => theme.space.xs};
  padding: ${({ theme }) => theme.space.sm};
  background: ${({ theme }) => theme.colors.ink};
  border-radius: ${({ theme }) => theme.radii.md};
  box-shadow: ${({ theme }) => theme.shadows.hard};
`

export const Menu = styled.div`
  position: absolute;
  left: 0;
  top: calc(100% + ${({ theme }) => theme.space.sm});
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 220px;
  padding: ${({ theme }) => theme.space.xs};
  background: ${({ theme }) => theme.colors.ink};
  border-radius: ${({ theme }) => theme.radii.md};
  box-shadow: ${({ theme }) => theme.shadows.hard};
`

export const MenuItem = styled.button<{ $active: boolean }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.md};
  height: 44px;
  padding: 0 ${({ theme }) => theme.space.md};
  border: none;
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme, $active }) => ($active ? theme.colors.accent : 'transparent')};
  color: ${({ theme, $active }) => ($active ? theme.colors.onAccent : theme.colors.onInk)};
  font-family: inherit;
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  text-align: left;
  cursor: pointer;

  &:hover {
    background: ${({ theme, $active }) => ($active ? theme.colors.accent : theme.colors.inkHover)};
  }
`

export const MenuNote = styled.span`
  margin-left: auto;
  font-weight: ${({ theme }) => theme.fontWeights.regular};
  opacity: 0.75;
`

export const SwatchButton = styled.button<{ $color: string; $active: boolean }>`
  width: 32px;
  height: 32px;
  padding: 0;
  background: ${({ $color }) => $color};
  border: 2px solid ${({ theme, $active }) => ($active ? theme.colors.accent : theme.colors.onInk)};
  border-radius: ${({ theme }) => theme.radii.md};
  outline: ${({ theme, $active }) => ($active ? `2px solid ${theme.colors.accent}` : 'none')};
  outline-offset: 1px;
  cursor: pointer;
`

export const FileInput = styled.input`
  display: none;
`
