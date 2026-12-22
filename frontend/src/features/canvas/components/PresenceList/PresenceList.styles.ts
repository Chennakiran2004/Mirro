import styled from 'styled-components'

export const List = styled.div`
  display: flex;
  align-items: center;

  & > * + * {
    margin-left: -8px;
  }

  & > * {
    border: 2px solid ${({ theme }) => theme.colors.ink};
  }
`
