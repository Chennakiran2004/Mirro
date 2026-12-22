import { sectionIds, steps } from '../../services/landingContent'
import { SectionHeading } from '../landing.styles'

import { Grid, Inner, Section, Step, StepNumber, StepText, StepTitle } from './StepsSection.styles'

type StepContent = (typeof steps)[number]

export const StepsSection = () => {
  const renderStep = (step: StepContent, index: number) => (
    <Step key={step.title}>
      <StepNumber aria-hidden="true">{String(index + 1).padStart(2, '0')}</StepNumber>
      <StepTitle>{step.title}</StepTitle>
      <StepText>{step.text}</StepText>
    </Step>
  )

  return (
    <Section id={sectionIds.steps}>
      <Inner>
        <SectionHeading>From messy ideas to a plan, in four steps.</SectionHeading>
        <Grid>{steps.map(renderStep)}</Grid>
      </Inner>
    </Section>
  )
}
