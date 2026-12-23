import { apiClient } from '@/shared/lib/apiClient'
import { apiBaseUrl } from '@/shared/lib/endpoints'

type UploadResponse = {
  image: { src: string }
}

export type ImageSize = {
  w: number
  h: number
}

const acceptedTypes = ['image/png', 'image/jpeg', 'image/webp']

const maxBytes = 5 * 1024 * 1024

const maxPlacedSide = 480

const uploadTimeoutMs = 30000

const loadFromUrl = (url: string, crossOrigin: boolean) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const element = new Image()

    if (crossOrigin) {
      element.crossOrigin = 'anonymous'
    }

    element.onload = () => resolve(element)
    element.onerror = () => reject(new Error('The image could not be loaded'))
    element.src = url
  })

const elementCache = new Map<string, Promise<HTMLImageElement>>()

export const imageService = {
  acceptAttribute: acceptedTypes.join(','),

  isImage(file: File) {
    return file.type.startsWith('image/')
  },

  validate(file: File) {
    if (!acceptedTypes.includes(file.type)) {
      return 'Images must be PNG, JPG or WebP.'
    }

    if (file.size > maxBytes) {
      return 'Images can be up to 5 MB.'
    }

    return null
  },

  async upload(boardId: string, file: File) {
    const { data } = await apiClient.post<UploadResponse>(`/boards/${boardId}/images`, file, {
      headers: { 'Content-Type': file.type },
      timeout: uploadTimeoutMs,
    })

    return data.image.src
  },

  resolveUrl(src: string) {
    return `${apiBaseUrl}${src}`
  },

  async measure(file: File): Promise<ImageSize> {
    const url = URL.createObjectURL(file)

    try {
      const element = await loadFromUrl(url, false)
      const longest = Math.max(element.naturalWidth, element.naturalHeight, 1)
      const scale = Math.min(1, maxPlacedSide / longest)

      return {
        w: Math.round(element.naturalWidth * scale),
        h: Math.round(element.naturalHeight * scale),
      }
    } finally {
      URL.revokeObjectURL(url)
    }
  },

  load(src: string) {
    const cached = elementCache.get(src)

    if (cached) {
      return cached
    }

    const pending = loadFromUrl(imageService.resolveUrl(src), true)

    elementCache.set(src, pending)
    pending.catch(() => elementCache.delete(src))

    return pending
  },

  async download(src: string) {
    const response = await fetch(imageService.resolveUrl(src))
    const url = URL.createObjectURL(await response.blob())
    const link = document.createElement('a')

    link.href = url
    link.download = src.split('/').pop() ?? 'image'
    link.click()

    URL.revokeObjectURL(url)
  },
}
