import styled from 'styled-components'

export const Frame = styled.svg`
  display: block;
  width: 100%;
  height: 100%;
`

export const Shape = styled.rect`
  stroke: ${({ theme }) => theme.colors.ink};
`

export const Line = styled.line`
  stroke: ${({ theme }) => theme.colors.ink};
`
