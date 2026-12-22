import styled from 'styled-components'

export const Form = styled.form`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: ${({ theme }) => theme.space.md};
`

export const FieldSlot = styled.div`
  flex: 1 1 240px;
`

export const SubmitSlot = styled.div`
  display: flex;
  align-items: center;
  height: ${({ theme }) => theme.sizes.control};
`
