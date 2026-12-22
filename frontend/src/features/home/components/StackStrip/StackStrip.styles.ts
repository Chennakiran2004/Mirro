import styled from 'styled-components'

import { Container } from '../landing.styles'

export const Strip = styled.section`
  background: ${({ theme }) => theme.colors.sticky.yellow};
  border-top: ${({ theme }) => theme.borders.ink};
  border-bottom: ${({ theme }) => theme.borders.ink};
`

export const Inner = styled(Container)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.space.md} 36px;
  padding-top: 28px;
  padding-bottom: 28px;
`

export const Label = styled.h2`
  margin: 0;
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  letter-spacing: 0.06em;
  text-transform: uppercase;
`

export const Items = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space.md} 36px;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: ${({ theme }) => theme.fontSizes.lg};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
`
