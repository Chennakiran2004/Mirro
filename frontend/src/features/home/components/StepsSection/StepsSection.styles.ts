import styled from 'styled-components'

import { Container } from '../landing.styles'

export const Section = styled.section`
  background: ${({ theme }) => theme.colors.ink};
  color: ${({ theme }) => theme.colors.onInk};
  scroll-margin-top: 72px;
`

export const Inner = styled(Container)`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.xxl};
  padding-top: 96px;
  padding-bottom: 96px;
`

export const Grid = styled.ol`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: ${({ theme }) => theme.space.xl};
  margin: 0;
  padding: 0;
  list-style: none;
`

export const Step = styled.li`
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 20px;
  border-top: 3px solid ${({ theme }) => theme.colors.accent};
`

export const StepNumber = styled.span`
  font-size: 44px;
  font-weight: 700;
  line-height: 1;
  color: ${({ theme }) => theme.colors.accent};
`

export const StepTitle = styled.h3`
  margin: 0;
  font-size: 22px;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
`

export const StepText = styled.p`
  margin: 0;
  font-size: ${({ theme }) => theme.fontSizes.lg};
  line-height: 1.5;
  color: ${({ theme }) => theme.colors.mutedOnInk};
`
