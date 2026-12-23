import { useMemo, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'

import { Button, Dialog, TextField } from '@/shared/components'
import type { TemplateObject } from '@/shared/types/templateObject'

import { templateCategories } from '../../services/templateCatalog'
import { templateLibrary } from '../../services/templateLibrary'
import type { TemplateEntry, TemplateFilter } from '../../services/templateLibrary'
import { TemplateCard } from '../TemplateCard'

import {
  Body,
  CategoryButton,
  CategoryList,
  Divider,
  Empty,
  Footer,
  FooterActions,
  FooterText,
  Grid,
  Main,
  SaveForm,
  SaveHint,
  SearchInput,
} from './TemplateGallery.styles'

export type TemplateSaveSource = {
  label: string
  capture: () => TemplateObject[]
}

type TemplateGalleryProps = {
  useLabel: string
  onUse: (templateId: string) => void
  onClose: () => void
  onStartBlank?: () => void
  saveSource?: TemplateSaveSource
}

const filters: Array<{ id: TemplateFilter; label: string }> = [
  { id: 'all', label: 'All templates' },
  ...templateCategories,
]

export const TemplateGallery = (props: TemplateGalleryProps) => {
  const { useLabel, onUse, onClose, onStartBlank, saveSource } = props

  const [entries, setEntries] = useState(() => templateLibrary.list())
  const [filter, setFilter] = useState<TemplateFilter>('all')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [saveName, setSaveName] = useState('')
  const [saveError, setSaveError] = useState<string | null>(null)

  const visible = useMemo(
    () => templateLibrary.filter(entries, filter, query),
    [entries, filter, query],
  )

  const selected = visible.find((entry) => entry.id === selectedId) ?? null

  const handleSearch = (event: ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value)
  }

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const objects = saveSource?.capture() ?? []
    const name = saveName.trim()

    if (objects.length === 0) {
      setSaveError('There is nothing on the board to save yet.')

      return
    }

    if (!templateLibrary.save(name || 'My template', objects)) {
      setSaveError('This template is too large to keep in the browser.')

      return
    }

    setSaveName('')
    setSaveError(null)
    setEntries(templateLibrary.list())
  }

  const handleDelete = () => {
    if (!selected) {
      return
    }

    templateLibrary.remove(selected.id)
    setSelectedId(null)
    setEntries(templateLibrary.list())
  }

  const renderFilter = (item: { id: TemplateFilter; label: string }) => (
    <CategoryButton
      key={item.id}
      type="button"
      $isActive={filter === item.id}
      aria-pressed={filter === item.id}
      onClick={() => setFilter(item.id)}
    >
      {item.label}
    </CategoryButton>
  )

  const renderCategories = () => (
    <CategoryList aria-label="Template categories">
      {filters.map(renderFilter)}
      <Divider />
      {renderFilter({ id: 'mine', label: 'My templates' })}
    </CategoryList>
  )

  const renderSaveForm = () => {
    if (filter !== 'mine' || !saveSource) {
      return null
    }

    return (
      <SaveForm onSubmit={handleSave}>
        <TextField
          label="Template name"
          value={saveName}
          onChange={(event) => setSaveName(event.target.value)}
          placeholder="My template"
          maxLength={60}
        />
        <Button type="submit" variant="outline">
          {saveSource.label}
        </Button>
        <SaveHint role={saveError ? 'alert' : undefined}>
          {saveError ??
            'Saved templates stay in this browser. Select items first to save only those.'}
        </SaveHint>
      </SaveForm>
    )
  }

  const renderEmpty = () => {
    if (filter === 'mine' && query === '') {
      return (
        <Empty>
          {saveSource
            ? 'You have no saved templates yet. Save this board above to reuse it later.'
            : 'You have no saved templates yet. Open a board, then choose Templates to save it.'}
        </Empty>
      )
    }

    return <Empty>No templates match your search.</Empty>
  }

  const renderCard = (entry: TemplateEntry) => (
    <TemplateCard
      key={entry.id}
      template={entry}
      isSelected={entry.id === selectedId}
      onPick={setSelectedId}
      onOpen={onUse}
    />
  )

  const renderGrid = () => {
    if (visible.length === 0) {
      return renderEmpty()
    }

    return <Grid>{visible.map(renderCard)}</Grid>
  }

  const renderMain = () => (
    <Main>
      <SearchInput
        type="search"
        aria-label="Search templates"
        placeholder="Search templates"
        value={query}
        onChange={handleSearch}
      />
      {renderSaveForm()}
      {renderGrid()}
    </Main>
  )

  const renderDelete = () => {
    if (selected?.category !== 'mine') {
      return null
    }

    return (
      <Button variant="outline" onClick={handleDelete}>
        Delete
      </Button>
    )
  }

  const renderBlank = () => {
    if (!onStartBlank) {
      return null
    }

    return (
      <Button variant="outline" onClick={onStartBlank}>
        Start blank
      </Button>
    )
  }

  const renderFooter = () => (
    <Footer>
      <FooterText>
        {selected ? `${selected.name}: ${selected.description}` : 'Pick a template to see it here.'}
      </FooterText>
      <FooterActions>
        {renderDelete()}
        {renderBlank()}
        <Button disabled={!selected} onClick={() => selected && onUse(selected.id)}>
          {useLabel}
        </Button>
      </FooterActions>
    </Footer>
  )

  return (
    <Dialog title="Templates" size="wide" onClose={onClose}>
      <Body>
        {renderCategories()}
        {renderMain()}
      </Body>
      {renderFooter()}
    </Dialog>
  )
}
