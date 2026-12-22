import { Fragment } from 'react'

import { aiAbilities, diagramExample, sectionIds } from '../../services/landingContent'
import { SectionHeading } from '../landing.styles'

import {
  Abilities,
  Ability,
  Copy,
  Example,
  Flow,
  FlowNode,
  Prompt,
  Section,
  Text,
} from './DiagramSection.styles'

const lastNodeIndex = diagramExample.nodes.length - 1

const shapeFor = (index: number) => {
  if (index === 0) {
    return 'start'
  }

  return index === lastNodeIndex ? 'end' : 'step'
}

export const DiagramSection = () => {
  const renderArrow = () => (
    <svg aria-hidden="true" width="28" height="12" viewBox="0 0 28 12">
      <path d="M0 6h22M18 1l6 5-6 5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )

  const renderNode = (label: string, index: number) => (
    <Fragment key={label}>
      {index > 0 ? renderArrow() : null}
      <FlowNode $shape={shapeFor(index)}>{label}</FlowNode>
    </Fragment>
  )

  const renderCopy = () => (
    <Copy>
      <SectionHeading>Type a sentence. Get a diagram.</SectionHeading>
      <Text>
        Describe a flow or a system in plain words and Mirro draws the shapes and connectors on the
        board. Every AI change can be undone by anyone on the team.
      </Text>
      <Abilities>
        {aiAbilities.map((ability) => (
          <Ability key={ability}>{ability}</Ability>
        ))}
      </Abilities>
    </Copy>
  )

  const renderExample = () => (
    <Example
      role="img"
      aria-label={`Example: the prompt "${diagramExample.prompt}" becomes a four-step diagram`}
    >
      <Prompt>{diagramExample.prompt}</Prompt>
      <Flow>{diagramExample.nodes.map(renderNode)}</Flow>
    </Example>
  )

  return (
    <Section id={sectionIds.ai}>
      {renderCopy()}
      {renderExample()}
    </Section>
  )
}
