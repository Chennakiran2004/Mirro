import styled from 'styled-components'

import { ActionRow, Container } from '../landing.styles'

export const Section = styled(Container).attrs({ as: 'section' })`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 28px;
  padding-top: 104px;
  padding-bottom: 104px;
  text-align: center;
`

export const Heading = styled.h2`
  margin: 0;
  max-width: 800px;
  font-size: clamp(36px, 5vw, 68px);
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.03em;
`

export const Actions = styled(ActionRow)`
  justify-content: center;
`
