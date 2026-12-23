import styled from 'styled-components'

export const Popover = styled.div`
  position: absolute;
  left: calc(100% + ${({ theme }) => theme.space.sm});
  top: 0;
  z-index: 6;
  display: grid;
  grid-template-columns: repeat(4, ${({ theme }) => theme.sizes.control});
  gap: ${({ theme }) => theme.space.xs};
  padding: ${({ theme }) => theme.space.sm};
  background: ${({ theme }) => theme.colors.ink};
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

export const ShapeButton = styled.button<{ $active: boolean }>`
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

export const Preview = styled.svg`
  display: block;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linejoin: round;
`
