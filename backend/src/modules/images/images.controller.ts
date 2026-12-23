import type { RequestHandler } from 'express'

import { imagesService } from './images.service'

type ImageParams = {
  boardId: string
  fileName: string
}

const oneYearSeconds = 60 * 60 * 24 * 365

export const imagesController = {
  upload: (async (req, res) => {
    const image = await imagesService.upload(req.params.boardId, req.body)

    res.status(201).json({ image })
  }) satisfies RequestHandler<ImageParams>,

  read: (async (req, res) => {
    const image = await imagesService.read(req.params.boardId, req.params.fileName)

    res
      .status(200)
      .set({
        'Content-Type': image.contentType,
        'Cache-Control': `public, max-age=${oneYearSeconds}, immutable`,
        'Cross-Origin-Resource-Policy': 'cross-origin',
        'X-Content-Type-Options': 'nosniff',
      })
      .send(image.data)
  }) satisfies RequestHandler<ImageParams>,
}
