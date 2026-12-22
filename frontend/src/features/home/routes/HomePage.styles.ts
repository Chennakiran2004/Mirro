import styled from 'styled-components'

export const Page = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 100%;
`

export const Content = styled.main`
  flex: 1;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.space.xxl};
  padding: ${({ theme }) => theme.space.xxl} ${({ theme }) => theme.space.xl};
  background-color: ${({ theme }) => theme.colors.paper};
  background-image:
    linear-gradient(${({ theme }) => theme.colors.grid} 1px, transparent 1px),
    linear-gradient(90deg, ${({ theme }) => theme.colors.grid} 1px, transparent 1px);
  background-size: ${({ theme }) => `${theme.sizes.gridCell}px ${theme.sizes.gridCell}px`};
`
