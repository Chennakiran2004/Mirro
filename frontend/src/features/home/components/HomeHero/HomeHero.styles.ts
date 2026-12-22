import { Link } from 'react-router-dom'
import styled from 'styled-components'

export const Hero = styled.section`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: ${({ theme }) => theme.space.xl};
  max-width: 560px;
`

export const Headline = styled.h1`
  margin: 0;
  font-size: ${({ theme }) => theme.fontSizes.display};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  line-height: 1.05;
  letter-spacing: -0.02em;
`

export const Lead = styled.p`
  margin: 0;
  font-size: ${({ theme }) => theme.fontSizes.lg};
  line-height: 1.5;
  color: ${({ theme }) => theme.colors.muted};
`

export const OpenBoardLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  height: ${({ theme }) => theme.sizes.control};
  padding: 0 ${({ theme }) => theme.space.xl};
  background: ${({ theme }) => theme.colors.accent};
  color: ${({ theme }) => theme.colors.onAccent};
  border: ${({ theme }) => theme.borders.ink};
  border-radius: ${({ theme }) => theme.radii.md};
  box-shadow: ${({ theme }) => theme.shadows.hard};
  font-size: ${({ theme }) => theme.fontSizes.lg};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  text-decoration: none;
`
