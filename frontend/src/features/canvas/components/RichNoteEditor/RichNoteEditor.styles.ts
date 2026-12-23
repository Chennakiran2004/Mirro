import styled from 'styled-components'

export const Editor = styled.div`
  position: absolute;
  box-sizing: border-box;
  margin: 0;
  outline: 2px solid ${({ theme }) => theme.colors.accent};
  outline-offset: 2px;
  border-radius: ${({ theme }) => theme.radii.sm};
  overflow: hidden;
  font-family: ${({ theme }) => theme.fonts.body};
  line-height: 1.3;
  color: ${({ theme }) => theme.colors.ink};
  transform-origin: top left;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  cursor: text;

  b,
  strong {
    font-weight: 700;
  }

  [data-kind='bullet'],
  [data-kind='todo'],
  [data-kind='done'] {
    position: relative;
    padding-left: 1.35em;
  }

  [data-kind='bullet']::before {
    content: '';
    position: absolute;
    left: 0.24em;
    top: 0.49em;
    width: 0.32em;
    height: 0.32em;
    border-radius: 50%;
    background: currentColor;
  }

  [data-kind='todo']::before,
  [data-kind='done']::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0.24em;
    width: 0.82em;
    height: 0.82em;
    box-sizing: border-box;
    border: 1.5px solid ${({ theme }) => theme.colors.ink};
    border-radius: 2px;
    background: ${({ theme }) => theme.colors.paper};
  }

  [data-kind='done']::before {
    background: ${({ theme }) => theme.colors.ink};
  }

  [data-kind='done'] {
    text-decoration: line-through;
    opacity: 0.7;
  }
`
