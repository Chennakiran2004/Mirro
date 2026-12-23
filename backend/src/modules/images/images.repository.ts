import { randomUUID } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

import { env } from '../../config/env'
import { prisma } from '../../shared/db/prisma'

type ImageStore = {
  save: (boardId: string, fileName: string, data: Buffer) => Promise<void>
  read: (boardId: string, fileName: string) => Promise<Buffer | null>
}

const root = path.resolve(env.UPLOADS_DIR)

const boardFolder = (boardId: string) => path.join(root, boardId)

const diskStore: ImageStore = {
  async save(boardId, fileName, data) {
    await mkdir(boardFolder(boardId), { recursive: true })
    await writeFile(path.join(boardFolder(boardId), fileName), data)
  },

  async read(boardId, fileName) {
    try {
      return await readFile(path.join(boardFolder(boardId), fileName))
    } catch {
      return null
    }
  },
}

const databaseStore: ImageStore = {
  async save(boardId, fileName, data) {
    await prisma.$executeRaw`
      INSERT INTO "BoardImage" ("id", "boardId", "fileName", "data")
      VALUES (${randomUUID()}, ${boardId}, ${fileName}, ${data})
      ON CONFLICT ("boardId", "fileName") DO UPDATE SET "data" = EXCLUDED."data"
    `
  },

  async read(boardId, fileName) {
    const rows = await prisma.$queryRaw<Array<{ data: Uint8Array }>>`
      SELECT "data" FROM "BoardImage" WHERE "boardId" = ${boardId} AND "fileName" = ${fileName} LIMIT 1
    `
    const [row] = rows

    return row ? Buffer.from(row.data) : null
  },
}

export const imagesRepository: ImageStore =
  env.IMAGE_STORAGE === 'database' ? databaseStore : diskStore
