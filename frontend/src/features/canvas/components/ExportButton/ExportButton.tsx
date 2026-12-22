import { observer } from 'mobx-react-lite'

import { Button } from '@/shared/components'

import { useBoardSession } from '../../providers/BoardSessionProvider'

export const ExportButton = observer(() => {
  const session = useBoardSession()

  const isDisabled = session.objects.count === 0 || session.isExporting

  return (
    <Button
      variant="outlineOnInk"
      disabled={isDisabled}
      title="Download the board as a PNG image"
      onClick={() => void session.exportImage()}
    >
      Export
    </Button>
  )
})
