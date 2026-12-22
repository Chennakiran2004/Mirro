import { useEffect, useState } from 'react'
import type { ChangeEvent, KeyboardEvent } from 'react'
import { useTheme } from 'styled-components'

import { iconLibrary } from '../../services/iconLibrary'
import type { IconEntry } from '../../services/iconLibrary'

import { Grid, IconButton, IconImage, Message, Popover, SearchInput } from './IconPicker.styles'

type IconPickerProps = {
  activeName: string
  onPick: (name: string) => void
}

type PreviewEntry = IconEntry & {
  url: string
}

const previewSize = 44

export const IconPicker = (props: IconPickerProps) => {
  const { activeName, onPick } = props

  const theme = useTheme()

  const [query, setQuery] = useState('')
  const [entries, setEntries] = useState<PreviewEntry[] | null>(null)

  useEffect(() => {
    let isCurrent = true

    const load = async () => {
      const results = await iconLibrary.search(query)

      const previews = await Promise.all(
        results.map(async (entry) => ({
          ...entry,
          url: (await iconLibrary.getSvgUrl(entry.name, theme.colors.onInk, previewSize)) ?? '',
        })),
      )

      if (isCurrent) {
        setEntries(previews)
      }
    }

    load().catch(() => {
      if (isCurrent) {
        setEntries([])
      }
    })

    return () => {
      isCurrent = false
    }
  }, [query, theme])

  const handleQueryChange = (event: ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    event.stopPropagation()
  }

  const renderEntry = (entry: PreviewEntry) => (
    <IconButton
      key={entry.name}
      type="button"
      $active={entry.name === activeName}
      aria-label={entry.label}
      aria-pressed={entry.name === activeName}
      title={entry.label}
      onClick={() => onPick(entry.name)}
    >
      <IconImage src={entry.url} alt="" />
    </IconButton>
  )

  const renderResults = () => {
    if (entries === null) {
      return <Message>Loading icons</Message>
    }

    if (entries.length === 0) {
      return <Message>No icons match that search.</Message>
    }

    return <Grid>{entries.map(renderEntry)}</Grid>
  }

  return (
    <Popover role="group" aria-label="Icons">
      <SearchInput
        aria-label="Search icons"
        placeholder="Search icons"
        value={query}
        autoFocus
        onChange={handleQueryChange}
        onKeyDown={handleKeyDown}
      />
      {renderResults()}
    </Popover>
  )
}
