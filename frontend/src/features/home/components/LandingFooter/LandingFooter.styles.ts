import { Link } from 'react-router-dom'
import styled from 'styled-components'

import { Container } from '../landing.styles'

export const Footer = styled.footer`
  background: ${({ theme }) => theme.colors.ink};
  color: ${({ theme }) => theme.colors.mutedOnInk};
`

export const Inner = styled(Container)`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space.lg};
  padding-top: 28px;
  padding-bottom: 28px;
  font-size: ${({ theme }) => theme.fontSizes.md};
`

export const Name = styled.span`
  color: ${({ theme }) => theme.colors.onInk};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
`

export const Links = styled.nav`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space.xl};
`

export const FooterLink = styled(Link)`
  text-decoration: none;

  &:hover {
    color: ${({ theme }) => theme.colors.onInk};
  }
`
