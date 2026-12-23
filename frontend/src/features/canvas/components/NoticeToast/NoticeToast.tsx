import { observer } from 'mobx-react-lite'
import { useEffect } from 'react'

import { useBoardSession } from '../../providers/BoardSessionProvider'

import { CloseButton, Toast } from './NoticeToast.styles'

const visibleMs = 6000

export const NoticeToast = observer(() => {
  const session = useBoardSession()

  const { notice, clearNotice } = session.ui

  useEffect(() => {
    if (!notice) {
      return
    }

    const timer = window.setTimeout(clearNotice, visibleMs)

    return () => {
      window.clearTimeout(timer)
    }
  }, [notice, clearNotice])

  const renderUploading = () => <Toast role="status">Uploading image</Toast>

  const renderNotice = () => (
    <Toast role="alert">
      {notice}
      <CloseButton type="button" aria-label="Dismiss" onClick={clearNotice}>
        ×
      </CloseButton>
    </Toast>
  )

  if (notice) {
    return renderNotice()
  }

  return session.isUploading ? renderUploading() : null
})
