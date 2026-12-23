import { observer } from 'mobx-react-lite'

import { Button } from '@/shared/components'

import { useBoardSession } from '../../providers/BoardSessionProvider'

export const TemplatesButton = observer(() => {
  const session = useBoardSession()

  const { isTemplateGalleryOpen, openTemplateGallery } = session.ui

  const renderLabel = () => 'Templates'

  return (
    <Button
      variant={isTemplateGalleryOpen ? 'accent' : 'outlineOnInk'}
      title="Add a ready-made layout, or save your own"
      onClick={openTemplateGallery}
    >
      {renderLabel()}
    </Button>
  )
})
