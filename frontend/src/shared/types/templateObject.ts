import type { Anchor, BoardObject } from './boardObject'

type OptionalFields = Partial<
  Pick<
    BoardObject,
    | 'shape'
    | 'icon'
    | 'wire'
    | 'crop'
    | 'mindSide'
    | 'routing'
    | 'arrows'
    | 'src'
    | 'points'
    | 'w'
    | 'h'
    | 'text'
    | 'style'
  >
>

export type TemplateLink = {
  key: string
  anchor: Anchor
}

export type TemplateObject = Pick<BoardObject, 'type' | 'x' | 'y'> &
  OptionalFields & {
    key?: string
    parentKey?: string
    isMindRoot?: boolean
    from?: TemplateLink
    to?: TemplateLink
  }
