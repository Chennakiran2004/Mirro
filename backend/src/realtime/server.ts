import { Server } from '@hocuspocus/server'

import { env } from '../config/env'
import { accessService } from '../modules/access/access.service'
import { canEditCanvas } from '../shared/auth/roles'
import type { BoardRole } from '../shared/auth/roles'
import { verifyAccessToken } from '../shared/auth/tokens'
import { logger } from '../shared/logger/logger'

import { boardPersistence, loadOrigin } from './persistence'

export type RealtimeContext = {
  userId: string | null
  role: BoardRole
}

type ClientCredentials = {
  accessToken?: string
  shareToken?: string
}

const parseCredentials = (token: string): ClientCredentials => {
  try {
    const parsed: unknown = JSON.parse(token)

    if (typeof parsed !== 'object' || parsed === null) {
      return {}
    }

    const { accessToken, shareToken } = parsed as Record<string, unknown>

    return {
      accessToken: typeof accessToken === 'string' ? accessToken : undefined,
      shareToken: typeof shareToken === 'string' ? shareToken : undefined,
    }
  } catch {
    return {}
  }
}

const createServer = () =>
  new Server<RealtimeContext>({
    name: 'mirro-realtime',
    port: env.REALTIME_PORT,
    quiet: true,
    debounce: 2000,
    maxDebounce: 10000,

    async onAuthenticate({ token, documentName, connectionConfig }) {
      const credentials = parseCredentials(token)
      const identity = credentials.accessToken ? verifyAccessToken(credentials.accessToken) : null
      const userId = identity?.userId ?? null

      const role = await accessService.resolveBoardRole({
        boardId: documentName,
        userId: userId ?? undefined,
        isGuest: identity?.isGuest ?? false,
        shareToken: credentials.shareToken,
      })

      if (!role) {
        throw new Error('You do not have access to this board')
      }

      connectionConfig.readOnly = !canEditCanvas(role)

      return { userId, role }
    },

    async onLoadDocument({ documentName, document }) {
      await boardPersistence.loadInto(documentName, document)
    },

    async onChange({ documentName, update, transactionOrigin }) {
      if (transactionOrigin === loadOrigin) {
        return
      }

      boardPersistence.queueUpdate(documentName, update)
    },

    async onStoreDocument({ documentName, document }) {
      await boardPersistence.compactIfNeeded(documentName, document)
    },

    async afterUnloadDocument({ documentName }) {
      await boardPersistence.flush(documentName).catch((error: unknown) => {
        logger.error({ err: error, boardId: documentName }, 'Failed to flush board on unload')
      })
    },
  })

let server: Server<RealtimeContext> | null = null

export const getRealtimeServer = () => {
  server ??= createServer()

  return server
}
