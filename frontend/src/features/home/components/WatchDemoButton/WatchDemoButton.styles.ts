import styled from 'styled-components'

import { actionLink } from '../landing.styles'

export const DemoButton = styled.button`
  ${actionLink}
  gap: 10px;
  padding: 0 ${({ theme }) => theme.space.xl};
  background: ${({ theme }) => theme.colors.paper};
  font-family: inherit;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  cursor: pointer;

  &:hover {
    background: ${({ theme }) => theme.colors.surfaceHover};
  }
`
