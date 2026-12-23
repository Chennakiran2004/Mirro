import { observer } from 'mobx-react-lite'
import { useEffect, useRef } from 'react'

import { useBoardSession } from '../providers/BoardSessionProvider'

type InitialTemplateProps = {
  templateId: string | null
  onApplied: () => void
}

export const InitialTemplate = observer((props: InitialTemplateProps) => {
  const { templateId, onApplied } = props

  const session = useBoardSession()

  const hasApplied = useRef(false)

  const { isLoaded, canEdit } = session

  useEffect(() => {
    if (!templateId || !isLoaded || hasApplied.current) {
      return
    }

    hasApplied.current = true

    if (canEdit && session.objects.count === 0) {
      session.applyTemplate(templateId)
    }

    onApplied()
  }, [templateId, isLoaded, canEdit, session, onApplied])

  return null
})
