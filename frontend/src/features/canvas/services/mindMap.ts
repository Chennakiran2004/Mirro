import type { BoardObject } from '@/shared/types/boardObject'
import { theme } from '@/shared/theme'

import type { Point } from './geometry'

export const mindRootMarker = 'root'

export const mindNodeSize = { w: 160, h: 48 }

export const mindRootSize = { w: 190, h: 60 }

export const mindRootFill = '#FFB37A'

const horizontalGap = 72

const verticalGap = 16

const { sticky } = theme.colors

const branchFills = [sticky.yellow, sticky.pink, sticky.blue, sticky.green, '#D0BFFF']

type TreeNode = Pick<BoardObject, 'id' | 'x' | 'y' | 'w' | 'h' | 'parentId'>

export const isMindNode = (object: Pick<BoardObject, 'parentId'> | undefined) =>
  object?.parentId !== undefined

export const isMindRoot = (object: Pick<BoardObject, 'parentId'> | undefined) =>
  object?.parentId === mindRootMarker

export const childrenOf = <T extends TreeNode>(nodes: T[], parentId: string) =>
  nodes
    .filter((node) => node.parentId === parentId && node.id !== parentId)
    .sort((a, b) => a.y - b.y)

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

const subtreeHeight = (nodes: TreeNode[], node: TreeNode): number => {
  const children = childrenOf(nodes, node.id)

  if (children.length === 0) {
    return node.h
  }

  const childrenHeight =
    children.reduce((total, child) => total + subtreeHeight(nodes, child), 0) +
    verticalGap * (children.length - 1)

  return Math.max(node.h, childrenHeight)
}

export const layoutTree = (nodes: TreeNode[], rootId: string) => {
  const positions = new Map<string, Point>()
  const root = nodes.find((node) => node.id === rootId)

  if (!root) {
    return positions
  }

  const place = (node: TreeNode, position: Point) => {
    positions.set(node.id, position)

    const children = childrenOf(nodes, node.id)
    const heights = children.map((child) => subtreeHeight(nodes, child))
    const total =
      heights.reduce((sum, height) => sum + height, 0) +
      verticalGap * Math.max(0, children.length - 1)

    let top = position.y + node.h / 2 - total / 2

    children.forEach((child, index) => {
      const height = heights[index] ?? child.h

      place(child, {
        x: position.x + node.w + horizontalGap,
        y: top + height / 2 - child.h / 2,
      })

      top += height + verticalGap
    })
  }

  place(root, { x: root.x, y: root.y })

  return positions
}
