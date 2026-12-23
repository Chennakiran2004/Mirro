import type { IncomingMessage, Server } from 'node:http'
import { connect } from 'node:net'
import type { Duplex } from 'node:stream'

import { env } from '../config/env'
import { logger } from '../shared/logger/logger'

export const realtimePath = '/collab'

const localHost = '127.0.0.1'

const toUpstreamPath = (url: string) => {
  const rest = url.slice(realtimePath.length)

  return rest.startsWith('/') ? rest : `/${rest}`
}

export const buildUpgradeRequest = (
  request: Pick<IncomingMessage, 'method' | 'url' | 'rawHeaders'>,
) => {
  const lines = [
    `${request.method ?? 'GET'} ${toUpstreamPath(request.url ?? realtimePath)} HTTP/1.1`,
  ]

  for (let index = 0; index < request.rawHeaders.length; index += 2) {
    lines.push(`${request.rawHeaders[index]}: ${request.rawHeaders[index + 1]}`)
  }

  return `${lines.join('\r\n')}\r\n\r\n`
}

const forward = (request: IncomingMessage, socket: Duplex, head: Buffer) => {
  const upstream = connect(env.REALTIME_PORT, localHost, () => {
    upstream.write(buildUpgradeRequest(request))

    if (head.length > 0) {
      upstream.write(head)
    }

    socket.pipe(upstream)
    upstream.pipe(socket)
  })

  upstream.on('error', (error) => {
    logger.warn({ err: error }, 'Realtime connection could not be forwarded')
    socket.destroy()
  })

  socket.on('error', () => upstream.destroy())
  socket.on('close', () => upstream.destroy())
  upstream.on('close', () => socket.destroy())
}

export const attachRealtimeProxy = (server: Server) => {
  server.on('upgrade', (request, socket, head) => {
    if (!request.url?.startsWith(realtimePath)) {
      socket.destroy()

      return
    }

    forward(request, socket, head)
  })
}
