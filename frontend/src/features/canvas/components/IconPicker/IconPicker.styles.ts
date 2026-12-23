import styled from 'styled-components'

export const Popover = styled.div`
  position: absolute;
  left: calc(100% + ${({ theme }) => theme.space.sm});
  top: 0;
  z-index: 6;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.sm};
  width: 264px;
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

export const SearchInput = styled.input`
  height: 36px;
  padding: 0 ${({ theme }) => theme.space.md};
  background: ${({ theme }) => theme.colors.paper};
  color: ${({ theme }) => theme.colors.ink};
  border: none;
  border-radius: ${({ theme }) => theme.radii.md};
  font-family: inherit;
  font-size: ${({ theme }) => theme.fontSizes.md};
`

export const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(6, 40px);
  gap: 2px;
  max-height: 252px;
  overflow-y: auto;
`

export const IconButton = styled.button<{ $active: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border: none;
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme, $active }) => ($active ? theme.colors.accent : 'transparent')};
  cursor: pointer;

  &:hover {
    background: ${({ theme, $active }) => ($active ? theme.colors.accent : theme.colors.inkHover)};
  }
`

export const IconImage = styled.img`
  display: block;
  width: 22px;
  height: 22px;
`

export const Message = styled.p`
  margin: 0;
  padding: ${({ theme }) => theme.space.sm};
  color: ${({ theme }) => theme.colors.mutedOnInk};
  font-size: ${({ theme }) => theme.fontSizes.sm};
`
