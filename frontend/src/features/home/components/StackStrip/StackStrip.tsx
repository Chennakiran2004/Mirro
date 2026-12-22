import { techStack } from '../../services/landingContent'

import { Inner, Items, Label, Strip } from './StackStrip.styles'

export const StackStrip = () => {
  const renderItems = () => (
    <Items>
      {techStack.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </Items>
  )

  return (
    <Strip>
      <Inner>
        <Label>Built with</Label>
        {renderItems()}
      </Inner>
    </Strip>
  )
}
