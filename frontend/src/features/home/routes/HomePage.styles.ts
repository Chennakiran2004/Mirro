import styled from 'styled-components'

export const Page = styled.div`
  min-height: 100%;
  background: ${({ theme }) => theme.colors.paper};
  scroll-behavior: smooth;

  @media (prefers-reduced-motion: reduce) {
    scroll-behavior: auto;
  }
`
