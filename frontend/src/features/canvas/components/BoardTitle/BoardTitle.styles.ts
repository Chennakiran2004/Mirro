import styled from 'styled-components'

export const StaticTitle = styled.span`
  min-width: 0;
  overflow: hidden;
  font-size: ${({ theme }) => theme.fontSizes.lg};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  white-space: nowrap;
  text-overflow: ellipsis;
`

export const TitleButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  min-width: 0;
  max-width: 100%;
  height: 36px;
  padding: 0 ${({ theme }) => theme.space.sm};
  background: transparent;
  color: ${({ theme }) => theme.colors.onInk};
  border: 1px solid transparent;
  border-radius: ${({ theme }) => theme.radii.md};
  font-family: inherit;
  font-size: ${({ theme }) => theme.fontSizes.lg};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  cursor: text;

  &:hover {
    border-color: ${({ theme }) => theme.colors.borderOnInk};
  }
`

export const TitleText = styled.span`
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
`

export const TitleInput = styled.input`
  width: 260px;
  max-width: 100%;
  min-width: 0;
  height: 36px;
  padding: 0 ${({ theme }) => theme.space.sm};
  background: ${({ theme }) => theme.colors.paper};
  color: ${({ theme }) => theme.colors.ink};
  border: 1px solid ${({ theme }) => theme.colors.accent};
  border-radius: ${({ theme }) => theme.radii.md};
  font-family: inherit;
  font-size: ${({ theme }) => theme.fontSizes.lg};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
`
