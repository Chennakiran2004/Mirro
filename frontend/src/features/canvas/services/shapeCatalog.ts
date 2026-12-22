import { shapeKinds } from '@/shared/types/boardObject'
import type { ShapeKind } from '@/shared/types/boardObject'

export type TextInset = {
  x: number
  y: number
}

export type ShapeDefinition = {
  kind: ShapeKind
  label: string
  outline: (w: number, h: number) => string
  textInset: TextInset
}

const noInset: TextInset = { x: 0, y: 0 }

const roundedRect = (w: number, h: number, radius: number) => {
  const r = Math.min(radius, w / 2, h / 2)

  return [
    `M ${r} 0`,
    `H ${w - r}`,
    `A ${r} ${r} 0 0 1 ${w} ${r}`,
    `V ${h - r}`,
    `A ${r} ${r} 0 0 1 ${w - r} ${h}`,
    `H ${r}`,
    `A ${r} ${r} 0 0 1 0 ${h - r}`,
    `V ${r}`,
    `A ${r} ${r} 0 0 1 ${r} 0`,
    'Z',
  ].join(' ')
}

const polygon = (points: Array<[number, number]>) =>
  `${points.map(([x, y], index) => `${index === 0 ? 'M' : 'L'} ${x} ${y}`).join(' ')} Z`

const ellipse = (w: number, h: number) =>
  `M 0 ${h / 2} A ${w / 2} ${h / 2} 0 1 1 ${w} ${h / 2} A ${w / 2} ${h / 2} 0 1 1 0 ${h / 2} Z`

const cylinder = (w: number, h: number) => {
  const cap = Math.min(h * 0.16, 22)

  return [
    `M 0 ${cap}`,
    `A ${w / 2} ${cap} 0 0 1 ${w} ${cap}`,
    `V ${h - cap}`,
    `A ${w / 2} ${cap} 0 0 1 0 ${h - cap}`,
    'Z',
    `M 0 ${cap}`,
    `A ${w / 2} ${cap} 0 0 0 ${w} ${cap}`,
  ].join(' ')
}

const documentShape = (w: number, h: number) => {
  const wave = Math.min(h * 0.14, 18)

  return [
    'M 0 0',
    `H ${w}`,
    `V ${h - wave}`,
    `Q ${w * 0.75} ${h - wave * 2.4} ${w / 2} ${h - wave}`,
    `Q ${w * 0.25} ${h + wave * 0.4} 0 ${h - wave}`,
    'Z',
  ].join(' ')
}

const star = (w: number, h: number) => {
  const points = 5
  const innerRatio = 0.42

  const vertices = Array.from({ length: points * 2 }, (_, index): [number, number] => {
    const angle = (index / (points * 2)) * Math.PI * 2 - Math.PI / 2
    const ratio = index % 2 === 0 ? 1 : innerRatio

    return [w / 2 + Math.cos(angle) * (w / 2) * ratio, h / 2 + Math.sin(angle) * (h / 2) * ratio]
  })

  return polygon(vertices)
}

const slant = (w: number) => Math.min(w * 0.18, 36)

const definitions: Record<ShapeKind, Omit<ShapeDefinition, 'kind'>> = {
  rectangle: { label: 'Rectangle', outline: (w, h) => roundedRect(w, h, 4), textInset: noInset },
  rounded: {
    label: 'Rounded rectangle',
    outline: (w, h) => roundedRect(w, h, 18),
    textInset: noInset,
  },
  pill: {
    label: 'Pill',
    outline: (w, h) => roundedRect(w, h, h / 2),
    textInset: { x: 0.08, y: 0 },
  },
  ellipse: { label: 'Ellipse', outline: ellipse, textInset: { x: 0.1, y: 0.1 } },
  diamond: {
    label: 'Diamond',
    outline: (w, h) =>
      polygon([
        [w / 2, 0],
        [w, h / 2],
        [w / 2, h],
        [0, h / 2],
      ]),
    textInset: { x: 0.22, y: 0.22 },
  },
  triangle: {
    label: 'Triangle',
    outline: (w, h) =>
      polygon([
        [w / 2, 0],
        [w, h],
        [0, h],
      ]),
    textInset: { x: 0.22, y: 0.3 },
  },
  parallelogram: {
    label: 'Parallelogram',
    outline: (w, h) =>
      polygon([
        [slant(w), 0],
        [w, 0],
        [w - slant(w), h],
        [0, h],
      ]),
    textInset: { x: 0.14, y: 0 },
  },
  trapezoid: {
    label: 'Trapezoid',
    outline: (w, h) =>
      polygon([
        [slant(w), 0],
        [w - slant(w), 0],
        [w, h],
        [0, h],
      ]),
    textInset: { x: 0.14, y: 0 },
  },
  hexagon: {
    label: 'Hexagon',
    outline: (w, h) =>
      polygon([
        [slant(w), 0],
        [w - slant(w), 0],
        [w, h / 2],
        [w - slant(w), h],
        [slant(w), h],
        [0, h / 2],
      ]),
    textInset: { x: 0.12, y: 0 },
  },
  cylinder: { label: 'Cylinder', outline: cylinder, textInset: { x: 0, y: 0.16 } },
  document: { label: 'Document', outline: documentShape, textInset: { x: 0, y: 0.08 } },
  star: { label: 'Star', outline: star, textInset: { x: 0.28, y: 0.3 } },
}

export const shapeCatalog: ShapeDefinition[] = shapeKinds.map((kind) => ({
  kind,
  ...definitions[kind],
}))

export const getShape = (kind: ShapeKind | undefined): ShapeDefinition => {
  const resolved = kind ?? 'rectangle'

  return { kind: resolved, ...definitions[resolved] }
}

export const defaultShapeKind: ShapeKind = 'rectangle'
