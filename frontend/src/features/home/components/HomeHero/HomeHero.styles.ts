import styled from 'styled-components'

import { ActionRow, Container } from '../landing.styles'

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
  flex-direction: column;
  align-items: center;
  gap: 44px;
  padding-top: 64px;
  padding-bottom: 96px;

  @media (max-width: 720px) {
    gap: 40px;
    padding-top: 48px;
    padding-bottom: 64px;
  }
`

export const Intro = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 22px;
  min-width: 0;
  text-align: center;
`

export const Media = styled.div`
  width: 100%;
  max-width: 960px;
  min-width: 0;
  padding-right: 10px;
`

export const Tag = styled.span`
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
  font-size: clamp(42px, 5.6vw, 76px);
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
  max-width: 680px;
  font-size: 20px;
  line-height: 1.5;
  color: ${({ theme }) => theme.colors.muted};
`

export const Actions = styled(ActionRow)`
  justify-content: center;
`
