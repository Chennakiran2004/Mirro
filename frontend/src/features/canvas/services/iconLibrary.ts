type IconElement = [string, Record<string, string | number | undefined>]

type IconCatalog = Record<string, IconElement[]>

export type IconEntry = {
  name: string
  label: string
}

const viewBoxSize = 24

const maxResults = 120

let catalogPromise: Promise<IconCatalog> | null = null

const imageCache = new Map<string, Promise<HTMLImageElement>>()

const loadCatalog = () => {
  catalogPromise ??= import('lucide').then((module) => module.icons as unknown as IconCatalog)

  return catalogPromise
}

const toLabel = (name: string) =>
  name.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Za-z])(\d)/g, '$1 $2')

const escapeAttribute = (value: string | number) =>
  String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

const buildElement = ([tag, attributes]: IconElement) => {
  const pairs = Object.entries(attributes)
    .filter(([key, value]) => key !== 'key' && value !== undefined)
    .map(([key, value]) => `${key}="${escapeAttribute(value ?? '')}"`)
    .join(' ')

  return `<${tag} ${pairs}/>`
}

const buildSvg = (elements: IconElement[], color: string, size: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${viewBoxSize} ${viewBoxSize}" ` +
  `fill="none" stroke="${escapeAttribute(color)}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">` +
  `${elements.map(buildElement).join('')}</svg>`

const toDataUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`

const loadImage = (source: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()

    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Icon could not be drawn'))
    image.src = source
  })

export const iconLibrary = {
  async search(query: string): Promise<IconEntry[]> {
    const catalog = await loadCatalog()
    const term = query.trim().toLowerCase().replace(/\s+/g, '')
    const names = Object.keys(catalog)
    const matches =
      term.length === 0 ? names : names.filter((name) => name.toLowerCase().includes(term))

    return matches.slice(0, maxResults).map((name) => ({ name, label: toLabel(name) }))
  },

  async getSvgUrl(name: string, color: string, size: number) {
    const catalog = await loadCatalog()
    const elements = catalog[name]

    return elements ? toDataUrl(buildSvg(elements, color, size)) : null
  },

  getImage(name: string, color: string, size: number) {
    const key = `${name}|${color}|${size}`
    const cached = imageCache.get(key)

    if (cached) {
      return cached
    }

    const pending = this.getSvgUrl(name, color, size).then((url) => {
      if (!url) {
        throw new Error(`Unknown icon "${name}"`)
      }

      return loadImage(url)
    })

    imageCache.set(key, pending)

    return pending
  },
}

export const defaultIconName = 'Star'

export const iconRenderSize = 192
