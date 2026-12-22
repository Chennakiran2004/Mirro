import styled from 'styled-components'

export const Editor = styled.textarea`
  position: absolute;
  margin: 0;
  border: none;
  outline: 2px solid ${({ theme }) => theme.colors.accent};
  outline-offset: 2px;
  border-radius: ${({ theme }) => theme.radii.sm};
  resize: none;
  overflow: hidden;
  font-family: ${({ theme }) => theme.fonts.body};
  line-height: 1.3;
  color: ${({ theme }) => theme.colors.ink};
  transform-origin: top left;
`
