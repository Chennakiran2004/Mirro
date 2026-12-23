import { describe, expect, it } from 'vitest'

import { templateCatalog } from './templateCatalog'
import { buildPreview } from './templatePreview'

describe('templateCatalog', () => {
  it('has unique ids', () => {
    const ids = templateCatalog.map((template) => template.id)

    expect(new Set(ids).size).toBe(ids.length)
  })

  it('builds every template near the origin with at least three objects', () => {
    templateCatalog.forEach((template) => {
      const objects = template.build()
      const solid = objects.filter((object) => object.type !== 'connector')

      expect(objects.length, template.id).toBeGreaterThanOrEqual(3)
      expect(Math.min(...solid.map((object) => object.x)), template.id).toBeGreaterThanOrEqual(0)
      expect(Math.min(...solid.map((object) => object.y)), template.id).toBeGreaterThanOrEqual(-40)
    })
  })

  it('only links objects that exist in the same template', () => {
    templateCatalog.forEach((template) => {
      const objects = template.build()
      const keys = new Set(objects.flatMap((object) => (object.key ? [object.key] : [])))

      objects.forEach((object) => {
        const references = [object.from?.key, object.to?.key, object.parentKey].filter(
          (key): key is string => key !== undefined,
        )

        references.forEach((key) => expect(keys.has(key), `${template.id}: ${key}`).toBe(true))
      })
    })
  })

  it('draws a preview with a line for each connector', () => {
    const flowchart = templateCatalog.find((template) => template.id === 'flowchart')
    const preview = buildPreview(flowchart?.build() ?? [])

    expect(preview.lines).toHaveLength(6)
    expect(preview.shapes).toHaveLength(7)
    expect(preview.width).toBeGreaterThan(preview.height)
  })
})
