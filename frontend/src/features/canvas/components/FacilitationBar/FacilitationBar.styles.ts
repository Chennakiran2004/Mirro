import styled from 'styled-components'

export const Bar = styled.div`
  position: absolute;
  right: ${({ theme }) => theme.space.lg};
  top: ${({ theme }) => theme.space.lg};
  z-index: 4;
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.xs};
  background: ${({ theme }) => theme.colors.ink};
  color: ${({ theme }) => theme.colors.onInk};
  border-radius: ${({ theme }) => theme.radii.md};
  box-shadow: ${({ theme }) => theme.shadows.hard};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};

  ${({ theme }) => theme.media.phone} {
    right: ${({ theme }) => theme.space.sm};
    top: ${({ theme }) => theme.space.sm};
    max-width: calc(100% - ${({ theme }) => theme.space.lg});
    flex-wrap: wrap;
    justify-content: flex-end;
  }
`

export const Section = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
`

export const Divider = styled.span`
  width: 1px;
  height: 22px;
  background: ${({ theme }) => theme.colors.borderOnInk};
`

export const BarButton = styled.button<{ $primary?: boolean }>`
  height: 36px;
  padding: 0 ${({ theme }) => theme.space.md};
  border: none;
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme, $primary }) => ($primary ? theme.colors.accent : 'transparent')};
  color: ${({ theme, $primary }) => ($primary ? theme.colors.onAccent : theme.colors.onInk)};
  font-family: inherit;
  font-size: inherit;
  font-weight: inherit;
  white-space: nowrap;
  cursor: pointer;

  &:hover {
    background: ${({ theme, $primary }) => ($primary ? theme.colors.accent : theme.colors.inkHover)};
  }
`

export const Clock = styled.span<{ $ended: boolean }>`
  padding: 0 ${({ theme }) => theme.space.md};
  color: ${({ theme }) => theme.colors.accent};
  font-size: ${({ theme, $ended }) => ($ended ? theme.fontSizes.lg : '22px')};
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
`

export const Label = styled.span`
  padding: 0 ${({ theme }) => theme.space.md};
  white-space: nowrap;
`

export const Menu = styled.div`
  position: absolute;
  right: 0;
  top: calc(100% + ${({ theme }) => theme.space.sm});
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.xs};
  padding: ${({ theme }) => theme.space.xs};
  background: ${({ theme }) => theme.colors.ink};
  border-radius: ${({ theme }) => theme.radii.md};
  box-shadow: ${({ theme }) => theme.shadows.hard};
`

export const MenuButton = styled(BarButton)`
  text-align: left;
`
