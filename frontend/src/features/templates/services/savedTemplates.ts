import type { TemplateObject } from '@/shared/types/templateObject'

export type SavedTemplate = {
  id: string
  name: string
  objects: TemplateObject[]
}

const storageKey = 'mirro.templates'

const maxSavedTemplates = 30

export const savedPrefix = 'saved:'

const read = (): SavedTemplate[] => {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(storageKey) ?? '[]')

    return Array.isArray(parsed) ? (parsed as SavedTemplate[]) : []
  } catch {
    return []
  }
}

const write = (templates: SavedTemplate[]) => {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(templates))

    return true
  } catch {
    return false
  }
}

export const savedTemplates = {
  list: read,

  find(id: string) {
    return read().find((template) => `${savedPrefix}${template.id}` === id)
  },

  add(name: string, objects: TemplateObject[]) {
    const template = { id: crypto.randomUUID(), name, objects }

    return write([template, ...read()].slice(0, maxSavedTemplates))
  },

  remove(id: string) {
    write(read().filter((template) => template.id !== id))
  },
}
