import styled from 'styled-components'

import { Container } from '../landing.styles'

export const Section = styled(Container).attrs({ as: 'section' })`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 56px;
  padding-top: 96px;
  padding-bottom: 96px;
  scroll-margin-top: 72px;
`

export const Copy = styled.div`
  flex: 1 1 380px;
  display: flex;
  flex-direction: column;
  gap: 20px;
`

export const Text = styled.p`
  margin: 0;
  font-size: 18px;
  line-height: 1.55;
  color: ${({ theme }) => theme.colors.muted};
`

export const Abilities = styled.ul`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.md};
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 17px;
  font-weight: ${({ theme }) => theme.fontWeights.medium};
`

export const Ability = styled.li`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.md};

  &::before {
    content: '';
    flex: none;
    width: 12px;
    height: 12px;
    background: ${({ theme }) => theme.colors.accent};
    border: ${({ theme }) => theme.borders.ink};
  }
`

export const Example = styled.div`
  flex: 1 1 460px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: ${({ theme }) => theme.space.xl};
  border: ${({ theme }) => theme.borders.ink};
  border-radius: 6px;
  box-shadow: 8px 8px 0 ${({ theme }) => theme.colors.ink};
`

export const Prompt = styled.div`
  padding: 14px ${({ theme }) => theme.space.lg};
  border: ${({ theme }) => theme.borders.ink};
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: ${({ theme }) => theme.fontSizes.lg};
  color: ${({ theme }) => theme.colors.muted};
`

export const Flow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  font-size: ${({ theme }) => theme.fontSizes.md};
  font-weight: ${({ theme }) => theme.fontWeights.medium};
`

export const FlowNode = styled.span<{ $shape: 'start' | 'step' | 'end' }>`
  padding: ${({ theme }) => theme.space.md} 18px;
  background: ${({ theme, $shape }) => ($shape === 'end' ? theme.colors.sticky.yellow : theme.colors.paper)};
  border: ${({ theme }) => theme.borders.ink};
  border-radius: ${({ theme, $shape }) => ($shape === 'start' ? theme.radii.pill : theme.radii.md)};
`
