import { features, sectionIds } from '../../services/landingContent'
import type { FeatureIconName } from '../../services/landingContent'
import { SectionHeading } from '../landing.styles'

import {
  Card,
  CardText,
  CardTitle,
  Grid,
  HeadingWrap,
  IconBox,
  Section,
} from './FeatureGrid.styles'

type Feature = (typeof features)[number]

const iconPaths: Record<FeatureIconName, string> = {
  cursor: 'M4 4l7 16 2-7 7-2z',
  spark: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18',
  history: 'M3 12a9 9 0 1 0 3-6.7M3 4v5h5M12 7v5l3 2',
}

export const FeatureGrid = () => {
  const renderIcon = (name: FeatureIconName) => (
    <svg
      aria-hidden="true"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d={iconPaths[name]} />
    </svg>
  )

  const renderCard = (feature: Feature) => (
    <Card key={feature.title}>
      <IconBox $tone={feature.tone}>{renderIcon(feature.icon)}</IconBox>
      <CardTitle>{feature.title}</CardTitle>
      <CardText>{feature.text}</CardText>
    </Card>
  )

  return (
    <Section id={sectionIds.features}>
      <HeadingWrap>
        <SectionHeading>Everything a team needs to work on the same canvas.</SectionHeading>
      </HeadingWrap>
      <Grid>{features.map(renderCard)}</Grid>
    </Section>
  )
}
