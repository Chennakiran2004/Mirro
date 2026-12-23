import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

import { env } from '../../config/env'

const root = path.resolve(env.UPLOADS_DIR)

const boardFolder = (boardId: string) => path.join(root, boardId)

export const imagesRepository = {
  async save(boardId: string, fileName: string, data: Buffer) {
    await mkdir(boardFolder(boardId), { recursive: true })
    await writeFile(path.join(boardFolder(boardId), fileName), data)
  },

  async read(boardId: string, fileName: string) {
    try {
      return await readFile(path.join(boardFolder(boardId), fileName))
    } catch {
      return null
    }
  },
}
