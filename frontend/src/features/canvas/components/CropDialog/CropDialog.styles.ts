import styled from 'styled-components'

import type { CropHandle } from '../../services/imageCrop'

const handleSize = 16

const touchSize = 36

export const Area = styled.div`
  position: relative;
  align-self: center;
  max-width: 100%;
  background: ${({ theme }) => theme.colors.surfaceHover};
  border: ${({ theme }) => theme.borders.ink};
  overflow: hidden;
  touch-action: none;
  user-select: none;
`

export const Picture = styled.img`
  display: block;
  width: 100%;
  height: 100%;
`

export const Shade = styled.div`
  position: absolute;
  inset: 0;
  background: rgba(17, 17, 17, 0.6);
`

export const Frame = styled.div`
  position: absolute;
  box-sizing: border-box;
  border: 2px solid ${({ theme }) => theme.colors.paper};
  background-repeat: no-repeat;
  cursor: move;
`

export const Handle = styled.span<{ $corner: Exclude<CropHandle, 'move'> }>`
  position: absolute;
  width: ${touchSize}px;
  height: ${touchSize}px;
  ${({ $corner }) => ($corner.startsWith('n') ? 'top' : 'bottom')}: ${-touchSize / 2}px;
  ${({ $corner }) => ($corner.endsWith('w') ? 'left' : 'right')}: ${-touchSize / 2}px;
  cursor: ${({ $corner }) => ($corner === 'nw' || $corner === 'se' ? 'nwse-resize' : 'nesw-resize')};

  &::after {
    content: '';
    position: absolute;
    left: ${(touchSize - handleSize) / 2}px;
    top: ${(touchSize - handleSize) / 2}px;
    width: ${handleSize}px;
    height: ${handleSize}px;
    box-sizing: border-box;
    background: ${({ theme }) => theme.colors.paper};
    border: 2px solid ${({ theme }) => theme.colors.ink};
  }
`

export const Actions = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.md};
`

export const Hint = styled.p`
  margin: 0;
  font-size: ${({ theme }) => theme.fontSizes.sm};
  color: ${({ theme }) => theme.colors.muted};
`

export const Buttons = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.space.md};
`
