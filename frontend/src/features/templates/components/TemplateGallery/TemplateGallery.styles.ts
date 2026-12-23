import styled from 'styled-components'

export const Body = styled.div`
  display: grid;
  grid-template-columns: 180px 1fr;
  gap: ${({ theme }) => theme.space.xl};
  min-height: 0;

  @media (max-width: 720px) {
    grid-template-columns: 1fr;
  }
`

export const CategoryList = styled.nav`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.xs};

  @media (max-width: 720px) {
    flex-direction: row;
    flex-wrap: wrap;
  }
`

export const CategoryButton = styled.button<{ $isActive: boolean }>`
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
  background: ${({ theme, $isActive }) => ($isActive ? theme.colors.ink : 'transparent')};
  color: ${({ theme, $isActive }) => ($isActive ? theme.colors.onInk : theme.colors.ink)};
  border: none;
  border-radius: ${({ theme }) => theme.radii.md};
  font-family: inherit;
  font-size: ${({ theme }) => theme.fontSizes.md};
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  text-align: left;
  cursor: pointer;

  &:hover {
    background: ${({ theme, $isActive }) =>
      $isActive ? theme.colors.ink : theme.colors.surfaceHover};
  }
`

export const Divider = styled.hr`
  width: 100%;
  margin: ${({ theme }) => theme.space.sm} 0;
  border: none;
  border-top: 1px solid ${({ theme }) => theme.colors.grid};

  @media (max-width: 720px) {
    display: none;
  }
`

export const Main = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.lg};
  min-width: 0;
`

export const SearchInput = styled.input`
  width: 100%;
  height: ${({ theme }) => theme.sizes.control};
  padding: 0 ${({ theme }) => theme.space.md};
  background: ${({ theme }) => theme.colors.paper};
  color: ${({ theme }) => theme.colors.ink};
  border: ${({ theme }) => theme.borders.ink};
  border-radius: ${({ theme }) => theme.radii.md};
  font-family: inherit;
  font-size: ${({ theme }) => theme.fontSizes.md};
`

export const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
  gap: ${({ theme }) => theme.space.lg};
  grid-auto-rows: max-content;
  height: 420px;
  align-content: start;
  padding: 0 ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.sm} 0;
  overflow-y: auto;
`

export const Empty = styled.p`
  height: 420px;
  margin: 0;
  color: ${({ theme }) => theme.colors.muted};
`

export const SaveForm = styled.form`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.md};
  border: 1.5px dashed ${({ theme }) => theme.colors.ink};
  border-radius: ${({ theme }) => theme.radii.md};

  label {
    flex: 1 1 200px;
  }

  button {
    height: ${({ theme }) => theme.sizes.control};
  }
`

export const SaveHint = styled.p`
  flex: 1 1 100%;
  margin: 0;
  font-size: ${({ theme }) => theme.fontSizes.sm};
  color: ${({ theme }) => theme.colors.muted};
`

export const Footer = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space.md};
  padding-top: ${({ theme }) => theme.space.lg};
  border-top: ${({ theme }) => theme.borders.ink};
`

export const FooterText = styled.p`
  flex: 1 1 240px;
  margin: 0;
  font-size: ${({ theme }) => theme.fontSizes.md};
  color: ${({ theme }) => theme.colors.muted};
`

export const FooterActions = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.space.md};
`
