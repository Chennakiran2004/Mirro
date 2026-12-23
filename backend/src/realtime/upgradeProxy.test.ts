import { describe, expect, it } from 'vitest'

import { buildUpgradeRequest } from './upgradeProxy'

describe('buildUpgradeRequest', () => {
  it('drops the /collab prefix and keeps every header as sent', () => {
    const text = buildUpgradeRequest({
      method: 'GET',
      url: '/collab',
      rawHeaders: ['Host', 'mirro.example', 'Upgrade', 'websocket', 'Sec-WebSocket-Key', 'abc=='],
    })

    expect(text).toBe(
      'GET / HTTP/1.1\r\nHost: mirro.example\r\nUpgrade: websocket\r\nSec-WebSocket-Key: abc==\r\n\r\n',
    )
  })

  it('keeps a sub-path and query string', () => {
    const text = buildUpgradeRequest({ method: 'GET', url: '/collab/board?x=1', rawHeaders: [] })

    expect(text.startsWith('GET /board?x=1 HTTP/1.1\r\n')).toBe(true)
  })
})
