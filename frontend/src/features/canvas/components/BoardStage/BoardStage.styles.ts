import styled from 'styled-components'

type SurfaceProps = {
  $cell: number
  $offsetX: number
  $offsetY: number
  $cursor: string
}

export const Surface = styled.div.attrs<SurfaceProps>(({ $cell, $offsetX, $offsetY, $cursor }) => ({
  style: {
    backgroundSize: `${$cell}px ${$cell}px`,
    backgroundPosition: `${$offsetX}px ${$offsetY}px`,
    cursor: $cursor,
  },
}))<SurfaceProps>`
  position: absolute;
  inset: 0;
  overflow: hidden;
  touch-action: none;
  background-color: ${({ theme }) => theme.colors.paper};
  background-image:
    linear-gradient(${({ theme }) => theme.colors.grid} 1px, transparent 1px),
    linear-gradient(90deg, ${({ theme }) => theme.colors.grid} 1px, transparent 1px);
`

export const EmptyHint = styled.p`
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  margin: 0;
  padding: ${({ theme }) => theme.space.lg} ${({ theme }) => theme.space.xl};
  background: ${({ theme }) => theme.colors.paper};
  border: 1.5px dashed ${({ theme }) => theme.colors.ink};
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: ${({ theme }) => theme.fontSizes.md};
  color: ${({ theme }) => theme.colors.muted};
  pointer-events: none;
`
