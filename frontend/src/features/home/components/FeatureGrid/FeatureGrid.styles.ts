import styled from 'styled-components'

import type { StickyTone } from '../../services/landingContent'
import { Container } from '../landing.styles'

export const Section = styled(Container).attrs({ as: 'section' })`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.xxl};
  padding-top: 96px;
  padding-bottom: 96px;
  scroll-margin-top: 72px;
`

export const HeadingWrap = styled.div`
  max-width: 720px;
`

export const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: ${({ theme }) => theme.space.xl};
`

export const Card = styled.article`
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 28px;
  border: ${({ theme }) => theme.borders.ink};
  border-radius: ${({ theme }) => theme.radii.md};
  box-shadow: 5px 5px 0 ${({ theme }) => theme.colors.ink};
`

export const IconBox = styled.div<{ $tone: StickyTone }>`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  background: ${({ theme, $tone }) => theme.colors.sticky[$tone]};
  border: ${({ theme }) => theme.borders.ink};
`

export const CardTitle = styled.h3`
  margin: 0;
  font-size: ${({ theme }) => theme.fontSizes.xl};
  font-weight: 700;
`

export const CardText = styled.p`
  margin: 0;
  font-size: ${({ theme }) => theme.fontSizes.lg};
  line-height: 1.55;
  color: ${({ theme }) => theme.colors.muted};
`
