import styled from 'styled-components'

export const Wrapper = styled.div`
  position: relative;
  display: inline-flex;
`

export const Menu = styled.div`
  position: absolute;
  right: 0;
  top: calc(100% + ${({ theme }) => theme.space.sm});
  z-index: 20;
  display: flex;
  flex-direction: column;
  width: 250px;
  padding: ${({ theme }) => theme.space.xs};
  background: ${({ theme }) => theme.colors.paper};
  border: ${({ theme }) => theme.borders.ink};
  border-radius: ${({ theme }) => theme.radii.md};
  box-shadow: ${({ theme }) => theme.shadows.hard};
`

export const MenuItem = styled.button`
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-height: 52px;
  justify-content: center;
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
  background: transparent;
  color: ${({ theme }) => theme.colors.ink};
  border: none;
  border-radius: ${({ theme }) => theme.radii.md};
  font-family: inherit;
  text-align: left;
  cursor: pointer;

  &:hover {
    background: ${({ theme }) => theme.colors.surfaceHover};
  }
`

export const MenuTitle = styled.span`
  font-size: ${({ theme }) => theme.fontSizes.md};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
`

export const MenuText = styled.span`
  font-size: ${({ theme }) => theme.fontSizes.sm};
  color: ${({ theme }) => theme.colors.muted};
`
