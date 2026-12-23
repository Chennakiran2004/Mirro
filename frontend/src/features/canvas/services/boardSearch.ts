import type { BoardObject } from '@/shared/types/boardObject'

const markup = /\*\*|~~|\*|^\s*(?:- |\[[ xX]?\] )/gm

const rowHeight = 40

export const plainText = (text: string) => text.replace(markup, '')

export const findMatches = (objects: BoardObject[], query: string) => {
  const needle = query.trim().toLowerCase()

  if (needle === '') {
    return []
  }

  return objects
    .filter(
      (object) =>
        object.type !== 'connector' && plainText(object.text).toLowerCase().includes(needle),
    )
    .sort(
      (a, b) => Math.round(a.y / rowHeight) - Math.round(b.y / rowHeight) || a.x - b.x || a.y - b.y,
    )
    .map((object) => object.id)
}

export const stepIndex = (current: number, total: number, direction: 1 | -1) =>
  total === 0 ? 0 : (current + direction + total) % total
