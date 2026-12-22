import styled from 'styled-components'

export type JobTone = 'neutral' | 'success' | 'danger'

export const Card = styled.li`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.md} 0;
  border-top: 1px solid ${({ theme }) => theme.colors.grid};
`

export const Body = styled.div`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
`

export const Title = styled.span`
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
`

export const Status = styled.span<{ $tone: JobTone }>`
  font-size: ${({ theme }) => theme.fontSizes.sm};
  overflow-wrap: anywhere;
  color: ${({ theme, $tone }) => {
    if ($tone === 'success') {
      return theme.colors.success
    }

    if ($tone === 'danger') {
      return theme.colors.danger
    }

    return theme.colors.muted
  }};
`
