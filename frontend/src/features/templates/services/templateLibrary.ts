import type { TemplateObject } from '@/shared/types/templateObject'

import { savedPrefix, savedTemplates } from './savedTemplates'
import { featuredTemplateIds, templateCatalog } from './templateCatalog'
import type { TemplateCategory } from './templateCatalog'

export type TemplateFilter = 'all' | 'mine' | TemplateCategory

export type TemplateEntry = {
  id: string
  name: string
  description: string
  category: TemplateCategory | 'mine'
  objects: TemplateObject[]
}

const builtInEntries = (): TemplateEntry[] =>
  templateCatalog.map((template) => ({
    id: template.id,
    name: template.name,
    description: template.description,
    category: template.category,
    objects: template.build(),
  }))

const savedEntries = (): TemplateEntry[] =>
  savedTemplates.list().map((template) => ({
    id: `${savedPrefix}${template.id}`,
    name: template.name,
    description: 'Saved by you in this browser',
    category: 'mine',
    objects: template.objects,
  }))

const matches = (entry: TemplateEntry, query: string) =>
  `${entry.name} ${entry.description}`.toLowerCase().includes(query.trim().toLowerCase())

export const templateLibrary = {
  list(): TemplateEntry[] {
    return [...builtInEntries(), ...savedEntries()]
  },

  featured(): TemplateEntry[] {
    const entries = builtInEntries()

    return featuredTemplateIds.flatMap((id) => entries.filter((entry) => entry.id === id))
  },

  find(id: string): TemplateEntry | undefined {
    return templateLibrary.list().find((entry) => entry.id === id)
  },

  filter(entries: TemplateEntry[], filter: TemplateFilter, query: string) {
    return entries.filter(
      (entry) => (filter === 'all' || entry.category === filter) && matches(entry, query),
    )
  },

  save(name: string, objects: TemplateObject[]) {
    return savedTemplates.add(name, objects)
  },

  remove(id: string) {
    savedTemplates.remove(id.slice(savedPrefix.length))
  },
}
