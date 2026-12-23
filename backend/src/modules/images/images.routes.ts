import express, { Router } from 'express'

import { BoardRole } from '../../shared/auth/roles'
import { authenticate, requireAccount } from '../../shared/middleware/authenticate'
import { requireBoardRole } from '../../shared/middleware/requireBoardRole'

import { imagesController } from './images.controller'
import { acceptedImageTypes, maxImageBytes } from './images.service'

const uploader = [authenticate, requireAccount, requireBoardRole(BoardRole.EDITOR)]

const readImageBody = express.raw({ type: acceptedImageTypes, limit: maxImageBytes })

export const imagesRoutes = Router()

imagesRoutes.post('/boards/:boardId/images', uploader, readImageBody, imagesController.upload)
imagesRoutes.get('/boards/:boardId/images/:fileName', imagesController.read)
