import { observer } from 'mobx-react-lite'
import { useEffect, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'

import { Button, SidePanel, TextField } from '@/shared/components'
import { formatDateTime } from '@/shared/lib/formatTime'

import type { BoardVersion } from '../../services/historyService'
import { HistoryStore, saveAction } from '../../store/HistoryStore'

import {
  ErrorText,
  Item,
  ItemText,
  List,
  Message,
  Meta,
  Name,
  SaveForm,
} from './HistoryPanel.styles'

type HistoryPanelProps = {
  boardId: string
  canEdit: boolean
  onClose: () => void
}

const describeAuthor = (version: BoardVersion) => {
  if (version.isAutomatic) {
    return 'Saved automatically'
  }

  return version.author ? `Saved by ${version.author.name}` : 'Saved by a guest'
}

export const HistoryPanel = observer((props: HistoryPanelProps) => {
  const { boardId, canEdit, onClose } = props

  const [store] = useState(() => new HistoryStore(boardId))
  const [name, setName] = useState('')

  const { versions, isLoading, isWorking, workingOn, error } = store

  useEffect(() => {
    void store.load()
  }, [store])

  const handleNameChange = (event: ChangeEvent<HTMLInputElement>) => {
    setName(event.target.value)
  }

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const saved = await store.save(name)

    if (saved) {
      setName('')
    }
  }

  const handleRestore = (version: BoardVersion) => {
    const label = version.name ?? formatDateTime(version.createdAt)

    if (window.confirm(`Restore the board to "${label}"? The current state is saved first.`)) {
      void store.restore(version.id)
    }
  }

  const renderSaveForm = () => {
    if (!canEdit) {
      return null
    }

    return (
      <SaveForm onSubmit={handleSave}>
        <TextField
          label="Version name"
          value={name}
          onChange={handleNameChange}
          placeholder="Before the workshop"
          maxLength={80}
        />
        <Button type="submit" isLoading={workingOn === saveAction} disabled={isWorking}>
          Save version
        </Button>
      </SaveForm>
    )
  }

  const renderRestore = (version: BoardVersion) => {
    if (!canEdit) {
      return null
    }

    return (
      <Button
        variant="outline"
        isLoading={workingOn === version.id}
        disabled={isWorking}
        onClick={() => handleRestore(version)}
      >
        Restore
      </Button>
    )
  }

  const renderVersion = (version: BoardVersion) => (
    <Item key={version.id}>
      <ItemText>
        <Name>{version.name ?? 'Untitled version'}</Name>
        <Meta>{formatDateTime(version.createdAt)}</Meta>
        <Meta>{describeAuthor(version)}</Meta>
      </ItemText>
      {renderRestore(version)}
    </Item>
  )

  const renderStatus = () => {
    if (error) {
      return <ErrorText role="alert">{error}</ErrorText>
    }

    if (isLoading && versions.length === 0) {
      return <Message>Loading versions</Message>
    }

    if (versions.length === 0) {
      return <Message>No versions yet. Save one to be able to return to it.</Message>
    }

    return null
  }

  return (
    <SidePanel title="Version history" onClose={onClose}>
      {renderSaveForm()}
      {renderStatus()}
      <List>{versions.map(renderVersion)}</List>
    </SidePanel>
  )
})
