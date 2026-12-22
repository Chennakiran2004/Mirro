import styled from 'styled-components'

import { Container } from '../landing.styles'

export const Hero = styled.section`
  background-color: ${({ theme }) => theme.colors.paper};
  background-image:
    linear-gradient(${({ theme }) => theme.colors.grid} 1px, transparent 1px),
    linear-gradient(90deg, ${({ theme }) => theme.colors.grid} 1px, transparent 1px);
  background-size: ${({ theme }) => `${theme.sizes.gridCell}px ${theme.sizes.gridCell}px`};
  border-bottom: ${({ theme }) => theme.borders.ink};
`

export const Inner = styled(Container)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 56px;
  padding-top: 80px;
  padding-bottom: 96px;

  @media (max-width: 720px) {
    gap: 40px;
    padding-top: 48px;
    padding-bottom: 64px;
  }
`

export const Intro = styled.div`
  flex: 1 1 420px;
  display: flex;
  flex-direction: column;
  gap: 22px;
  min-width: 0;
`

export const Media = styled.div`
  flex: 1.25 1 480px;
  min-width: 0;
  padding-right: 10px;
`

export const Tag = styled.span`
  align-self: flex-start;
  padding: 6px ${({ theme }) => theme.space.md};
  background: ${({ theme }) => theme.colors.ink};
  color: ${({ theme }) => theme.colors.onInk};
  border-radius: ${({ theme }) => theme.radii.sm};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  letter-spacing: 0.06em;
  text-transform: uppercase;
`

export const Headline = styled.h1`
  margin: 0;
  font-size: clamp(42px, 5vw, 68px);
  font-weight: 700;
  line-height: 1.12;
  letter-spacing: -0.03em;
`

export const Highlight = styled.span`
  padding: 0 10px;
  background: ${({ theme }) => theme.colors.accent};
  white-space: nowrap;
`

export const Lead = styled.p`
  margin: 0;
  max-width: 520px;
  font-size: 20px;
  line-height: 1.5;
  color: ${({ theme }) => theme.colors.muted};
`
