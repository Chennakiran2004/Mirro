import type { BoardObject, ConnectorRouting, MindSide } from '@/shared/types/boardObject'
import { theme } from '@/shared/theme'

import type { Point } from './geometry'

export type MindLayout = 'right' | 'both' | 'down' | 'left'

export type MindFlow = 'right' | 'left' | 'down' | 'up' | 'stackDown' | 'stackUp'

export type MindSpot = 'right' | 'left' | 'top' | 'bottom'

export type MindControl = {
  spot: MindSpot
  kind: 'child' | 'sibling'
  side?: MindSide
}

export const mindRootMarker = 'root'

export const mindNodeSize = { w: 160, h: 48 }

export const mindRootSize = { w: 190, h: 60 }

export const mindRootFill = '#FFB37A'

export const mindSpineInset = 20

export const defaultMindSide: MindSide = 'right'

export const defaultMindRouting: ConnectorRouting = 'curved'

const horizontalGap = 72

const verticalGap = 16

const rowGap = 32

const rowDistance = 64

const stackGap = 14

const stackIndent = 44

const { sticky } = theme.colors

const branchFills = [sticky.yellow, sticky.pink, sticky.blue, sticky.green, '#D0BFFF']

type TreeNode = Pick<
  BoardObject,
  'id' | 'x' | 'y' | 'w' | 'h' | 'parentId' | 'mindSide' | 'collapsed'
>

type NodeLookup = (id: string) => TreeNode | undefined

type Size = { w: number; h: number }

type Positions = Map<string, Point>

export const isMindNode = (object: Pick<BoardObject, 'parentId'> | undefined) =>
  object?.parentId !== undefined

export const isMindRoot = (object: Pick<BoardObject, 'parentId'> | undefined) =>
  object?.parentId === mindRootMarker

export const lookupOf = <T extends TreeNode>(nodes: T[]): NodeLookup => {
  const byId = new Map(nodes.map((node) => [node.id, node]))

  return (id) => byId.get(id)
}

export const childrenOf = <T extends TreeNode>(nodes: T[], parentId: string) =>
  nodes
    .filter((node) => node.parentId === parentId && node.id !== parentId)
    .sort((a, b) => a.y - b.y || a.x - b.x)

export const descendantsOf = <T extends TreeNode>(nodes: T[], parentId: string): T[] =>
  childrenOf(nodes, parentId).flatMap((child) => [child, ...descendantsOf(nodes, child.id)])

export const findRoot = <T extends TreeNode>(nodes: T[], nodeId: string): T | undefined => {
  const byId = new Map(nodes.map((node) => [node.id, node]))

  let current = byId.get(nodeId)
  let steps = 0

  while (current && !isMindRoot(current) && steps < nodes.length) {
    current = current.parentId ? byId.get(current.parentId) : undefined
    steps += 1
  }

  return current && isMindRoot(current) ? current : undefined
}

export const branchFillFor = (siblingIndex: number) =>
  branchFills[siblingIndex % branchFills.length] ?? sticky.yellow

export const sideOf = (lookup: NodeLookup, nodeId: string): MindSide => {
  const maxSteps = 200

  let current = lookup(nodeId)
  let steps = 0

  while (current && !isMindRoot(current) && steps < maxSteps) {
    const parent = current.parentId ? lookup(current.parentId) : undefined

    if (!parent || isMindRoot(parent)) {
      return current.mindSide ?? defaultMindSide
    }

    current = parent
    steps += 1
  }

  return defaultMindSide
}

export const flowFor = (side: MindSide, isUnderRoot: boolean): MindFlow => {
  if (side === 'right' || side === 'left') {
    return side
  }

  if (side === 'bottom') {
    return isUnderRoot ? 'down' : 'stackDown'
  }

  return isUnderRoot ? 'up' : 'stackUp'
}

export const flowOf = (lookup: NodeLookup, nodeId: string): MindFlow | undefined => {
  const node = lookup(nodeId)
  const parent = node?.parentId ? lookup(node.parentId) : undefined

  if (!node || !parent) {
    return undefined
  }

  return flowFor(sideOf(lookup, nodeId), isMindRoot(parent))
}

const byX = (a: TreeNode, b: TreeNode) => a.x - b.x || a.y - b.y

const byY = (a: TreeNode, b: TreeNode) => a.y - b.y || a.x - b.x

const byYDescending = (a: TreeNode, b: TreeNode) => b.y - a.y || a.x - b.x

const orderFor = (flow: MindFlow) => {
  if (flow === 'down' || flow === 'up') {
    return byX
  }

  return flow === 'stackUp' ? byYDescending : byY
}

export const orderedChildren = <T extends TreeNode>(nodes: T[], parent: T, side: MindSide) => {
  const isRoot = isMindRoot(parent)

  return nodes
    .filter((node) => node.parentId === parent.id && node.id !== parent.id)
    .filter((node) => !isRoot || (node.mindSide ?? defaultMindSide) === side)
    .sort(orderFor(flowFor(side, isRoot)))
}

const openChildren = (nodes: TreeNode[], parent: TreeNode, side: MindSide) =>
  parent.collapsed ? [] : orderedChildren(nodes, parent, side)

export const seedPoint = (parent: TreeNode, last: TreeNode | undefined, flow: MindFlow): Point => {
  if (flow === 'down' || flow === 'up') {
    return { x: (last?.x ?? parent.x) + 1, y: parent.y }
  }

  if (flow === 'stackUp') {
    return { x: parent.x, y: (last?.y ?? parent.y) - mindNodeSize.h }
  }

  return { x: parent.x, y: (last?.y ?? parent.y) + mindNodeSize.h }
}

export const layoutSides = (count: number, layout: MindLayout): MindSide[] =>
  Array.from({ length: count }, (_, index) => {
    if (layout === 'down') {
      return 'bottom'
    }

    if (layout === 'both') {
      return index < Math.ceil(count / 2) ? 'right' : 'left'
    }

    return layout
  })

export const layoutOf = (sides: MindSide[]): MindLayout | undefined => {
  const used = new Set(sides)

  if (used.size === 0) {
    return 'right'
  }

  if (used.size === 1) {
    const [only] = sides

    return only === 'bottom' ? 'down' : only === 'top' ? undefined : only
  }

  return used.size === 2 && used.has('right') && used.has('left') ? 'both' : undefined
}

export const nextSideFor = (sides: MindSide[]): MindSide => {
  const used = new Set(sides)
  const [only] = sides

  if (used.size === 1 && only) {
    return only
  }

  if (layoutOf(sides) !== 'both') {
    return defaultMindSide
  }

  const rightCount = sides.filter((side) => side === 'right').length

  return rightCount * 2 > sides.length ? 'left' : 'right'
}

export const controlsFor = (isRoot: boolean, flow: MindFlow | undefined): MindControl[] => {
  if (isRoot || !flow) {
    return [
      { spot: 'right', kind: 'child', side: 'right' },
      { spot: 'left', kind: 'child', side: 'left' },
      { spot: 'top', kind: 'child', side: 'top' },
      { spot: 'bottom', kind: 'child', side: 'bottom' },
    ]
  }

  if (flow === 'right' || flow === 'left') {
    return [
      { spot: flow, kind: 'child' },
      { spot: 'bottom', kind: 'sibling' },
    ]
  }

  return [
    { spot: flow === 'down' || flow === 'stackDown' ? 'bottom' : 'top', kind: 'child' },
    { spot: 'right', kind: 'sibling' },
  ]
}

const total = (values: number[], gap: number) =>
  values.reduce((sum, value) => sum + value, 0) + gap * Math.max(0, values.length - 1)

const spanOf = (nodes: TreeNode[], node: TreeNode, side: MindSide): number => {
  const spans = openChildren(nodes, node, side).map((child) => spanOf(nodes, child, side))

  return spans.length === 0 ? node.h : Math.max(node.h, total(spans, verticalGap))
}

const placeBeside = (
  nodes: TreeNode[],
  parent: TreeNode,
  origin: Point,
  side: 'right' | 'left',
  positions: Positions,
): number => {
  const children = openChildren(nodes, parent, side)
  const spans = children.map((child) => spanOf(nodes, child, side))
  const height = total(spans, verticalGap)

  let top = origin.y + parent.h / 2 - height / 2

  children.forEach((child, index) => {
    const span = spans[index] ?? child.h
    const position = {
      x:
        side === 'right' ? origin.x + parent.w + horizontalGap : origin.x - horizontalGap - child.w,
      y: top + span / 2 - child.h / 2,
    }

    positions.set(child.id, position)
    placeBeside(nodes, child, position, side, positions)

    top += span + verticalGap
  })

  return height
}

const stackSize = (nodes: TreeNode[], node: TreeNode, side: MindSide): Size => {
  const sizes = openChildren(nodes, node, side).map((child) => stackSize(nodes, child, side))

  return {
    w: Math.max(node.w, ...sizes.map((size) => stackIndent + size.w)),
    h: node.h + sizes.reduce((sum, size) => sum + stackGap + size.h, 0),
  }
}

const placeStack = (
  nodes: TreeNode[],
  node: TreeNode,
  position: Point,
  side: 'top' | 'bottom',
  positions: Positions,
) => {
  positions.set(node.id, position)

  const direction = side === 'bottom' ? 1 : -1

  let edge = side === 'bottom' ? position.y + node.h + stackGap : position.y - stackGap

  openChildren(nodes, node, side).forEach((child) => {
    const size = stackSize(nodes, child, side)

    placeStack(
      nodes,
      child,
      { x: position.x + stackIndent, y: side === 'bottom' ? edge : edge - child.h },
      side,
      positions,
    )

    edge += direction * (size.h + stackGap)
  })
}

const placeRow = (
  nodes: TreeNode[],
  root: TreeNode,
  side: 'top' | 'bottom',
  edge: number,
  positions: Positions,
) => {
  const children = openChildren(nodes, root, side)
  const widths = children.map((child) => stackSize(nodes, child, side).w)

  let left = root.x + root.w / 2 - total(widths, rowGap) / 2

  children.forEach((child, index) => {
    placeStack(
      nodes,
      child,
      { x: left, y: side === 'bottom' ? edge : edge - child.h },
      side,
      positions,
    )

    left += (widths[index] ?? child.w) + rowGap
  })
}

export const layoutTree = (nodes: TreeNode[], rootId: string) => {
  const positions: Positions = new Map()
  const root = nodes.find((node) => node.id === rootId)

  if (!root) {
    return positions
  }

  const origin = { x: root.x, y: root.y }

  positions.set(root.id, origin)

  const rightHeight = placeBeside(nodes, root, origin, 'right', positions)
  const leftHeight = placeBeside(nodes, root, origin, 'left', positions)
  const centerY = root.y + root.h / 2
  const reach = Math.max(root.h, rightHeight, leftHeight) / 2

  placeRow(nodes, root, 'bottom', centerY + reach + rowDistance, positions)
  placeRow(nodes, root, 'top', centerY - reach - rowDistance, positions)

  return positions
}

export const hiddenBranchIds = <T extends TreeNode>(nodes: T[]) =>
  new Set(
    nodes
      .filter((node) => node.collapsed)
      .flatMap((node) => descendantsOf(nodes, node.id).map((child) => child.id)),
  )
