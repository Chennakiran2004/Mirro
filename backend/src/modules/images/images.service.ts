import { randomUUID } from 'node:crypto'

import { AppError } from '../../shared/errors/AppError'

import { imagesRepository } from './images.repository'

type ImageFormat = {
  extension: string
  contentType: string
  matches: (data: Buffer) => boolean
}

const startsWith = (data: Buffer, signature: number[], offset = 0) =>
  signature.every((byte, index) => data[offset + index] === byte)

const formats: ImageFormat[] = [
  {
    extension: 'png',
    contentType: 'image/png',
    matches: (data) => startsWith(data, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  },
  {
    extension: 'jpg',
    contentType: 'image/jpeg',
    matches: (data) => startsWith(data, [0xff, 0xd8, 0xff]),
  },
  {
    extension: 'webp',
    contentType: 'image/webp',
    matches: (data) =>
      startsWith(data, [0x52, 0x49, 0x46, 0x46]) && startsWith(data, [0x57, 0x45, 0x42, 0x50], 8),
  },
]

const safeIdPattern = /^[A-Za-z0-9_-]{1,80}$/

const fileNamePattern = /^[0-9a-f-]{36}\.(png|jpg|webp)$/

export const acceptedImageTypes = formats.map((format) => format.contentType)

export const maxImageBytes = 5 * 1024 * 1024

export const imagesService = {
  async upload(boardId: string, data: unknown) {
    if (!Buffer.isBuffer(data) || data.length === 0) {
      throw AppError.badRequest('Send a PNG, JPG or WebP image')
    }

    const format = formats.find((candidate) => candidate.matches(data))

    if (!format || !safeIdPattern.test(boardId)) {
      throw AppError.badRequest('Images must be PNG, JPG or WebP')
    }

    const fileName = `${randomUUID()}.${format.extension}`

    await imagesRepository.save(boardId, fileName, data)

    return { src: `/boards/${boardId}/images/${fileName}` }
  },

  async read(boardId: string, fileName: string) {
    const format = formats.find((candidate) => fileName.endsWith(`.${candidate.extension}`))

    if (!format || !safeIdPattern.test(boardId) || !fileNamePattern.test(fileName)) {
      throw AppError.notFound('Image not found')
    }

    const data = await imagesRepository.read(boardId, fileName)

    if (!data) {
      throw AppError.notFound('Image not found')
    }

    return { data, contentType: format.contentType }
  },
}
