import styled from 'styled-components'

type CursorProps = {
  $x: number
  $y: number
}

export const Layer = styled.div`
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
`

export const Cursor = styled.div.attrs<CursorProps>(({ $x, $y }) => ({
  style: { transform: `translate(${$x}px, ${$y}px)` },
}))<CursorProps>`
  position: absolute;
  left: 0;
  top: 0;
  display: flex;
  align-items: flex-start;
  gap: 2px;
  transition: transform 80ms linear;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`

export const Label = styled.span<{ $color: string }>`
  margin-top: 14px;
  padding: 2px ${({ theme }) => theme.space.sm};
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ $color }) => $color};
  color: ${({ theme }) => theme.colors.onInk};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  white-space: nowrap;
`
