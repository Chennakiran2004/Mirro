import { useMemo, useState } from 'react'
import type { ChangeEvent } from 'react'

import {
  TemplateCard,
  TemplateGallery,
  TemplatePreview,
  templateLibrary,
} from '@/features/templates'
import type { TemplateEntry } from '@/features/templates'
import { Button, Dialog, TextField } from '@/shared/components'

import {
  BlankCard,
  BlankLabel,
  BlankMark,
  ConfirmActions,
  ConfirmPreview,
  ConfirmText,
  Header,
  NameSlot,
  Panel,
  Row,
  Title,
} from './NewBoardPanel.styles'

type NewBoardPanelProps = {
  isCreating: boolean
  onCreate: (name: string, templateId: string | null) => Promise<boolean>
}

export const NewBoardPanel = (props: NewBoardPanelProps) => {
  const { isCreating, onCreate } = props

  const [name, setName] = useState('')
  const [isGalleryOpen, setIsGalleryOpen] = useState(false)
  const [pendingId, setPendingId] = useState<string | null>(null)

  const featured = useMemo(() => templateLibrary.featured(), [])
  const pending = featured.find((template) => template.id === pendingId) ?? null

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setName(event.target.value)
  }

  const handleCreate = async (templateId: string | null) => {
    const templateName = templateId ? templateLibrary.find(templateId)?.name : undefined
    const created = await onCreate(name.trim() || (templateName ?? ''), templateId)

    if (created) {
      setName('')
      setIsGalleryOpen(false)
      setPendingId(null)
    }
  }

  const renderHeader = () => (
    <Header>
      <Title>Start a new board</Title>
      <Button variant="outline" onClick={() => setIsGalleryOpen(true)}>
        Browse all templates
      </Button>
    </Header>
  )

  const renderName = () => (
    <NameSlot>
      <TextField
        label="New board name (optional)"
        value={name}
        onChange={handleChange}
        placeholder="Untitled board"
        maxLength={80}
      />
    </NameSlot>
  )

  const renderBlank = () => (
    <BlankCard type="button" disabled={isCreating} onClick={() => void handleCreate(null)}>
      <BlankMark aria-hidden="true">+</BlankMark>
      <BlankLabel>{isCreating && !pending ? 'Creating…' : 'Blank board'}</BlankLabel>
    </BlankCard>
  )

  const renderTemplate = (template: TemplateEntry) => (
    <TemplateCard
      key={template.id}
      template={template}
      isCompact
      isDisabled={isCreating}
      onPick={setPendingId}
    />
  )

  const renderConfirm = () => {
    if (!pending) {
      return null
    }

    const boardName = name.trim() || pending.name

    return (
      <Dialog title={`Use the ${pending.name} template?`} onClose={() => setPendingId(null)}>
        <ConfirmPreview>
          <TemplatePreview objects={pending.objects} />
        </ConfirmPreview>
        <ConfirmText>
          This creates a new board called "{boardName}" with this layout: {pending.description}.
        </ConfirmText>
        <ConfirmActions>
          <Button variant="outline" onClick={() => setPendingId(null)}>
            Cancel
          </Button>
          <Button isLoading={isCreating} onClick={() => void handleCreate(pending.id)}>
            Use this template
          </Button>
        </ConfirmActions>
      </Dialog>
    )
  }

  const renderGallery = () => {
    if (!isGalleryOpen) {
      return null
    }

    return (
      <TemplateGallery
        useLabel="Use this template"
        onUse={(templateId) => void handleCreate(templateId)}
        onStartBlank={() => void handleCreate(null)}
        onClose={() => setIsGalleryOpen(false)}
      />
    )
  }

  return (
    <Panel aria-label="Start a new board">
      {renderHeader()}
      {renderName()}
      <Row>
        {renderBlank()}
        {featured.map(renderTemplate)}
      </Row>
      {renderConfirm()}
      {renderGallery()}
    </Panel>
  )
}
