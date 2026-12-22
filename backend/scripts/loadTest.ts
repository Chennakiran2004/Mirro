import { randomUUID } from 'node:crypto'

import * as Y from 'yjs'

import { connectClient, wait } from './realtimeClient'
import type { RealtimeClient } from './realtimeClient'

const apiUrl = process.env.API_URL ?? 'http://localhost:4000/api'

const objectCount = Number(process.env.OBJECTS ?? 2000)

const clientCount = Number(process.env.CLIENTS ?? 10)

const roundsPerClient = Number(process.env.ROUNDS ?? 20)

const columns = 50

const percentile = (values: number[], fraction: number) => {
  const sorted = [...values].sort((a, b) => a - b)
  const index = Math.min(sorted.length - 1, Math.floor(sorted.length * fraction))

  return sorted[index] ?? 0
}

const buildSticky = (index: number) => {
  const now = Date.now()
  const entry = new Y.Map<unknown>()

  const fields: Record<string, unknown> = {
    id: randomUUID(),
    type: 'sticky',
    x: (index % columns) * 180,
    y: Math.floor(index / columns) * 140,
    w: 160,
    h: 120,
    text: `Note ${index + 1}`,
    style: { fill: '#FFD60A', stroke: '#111111', fontSize: 16 },
    z: `${String(now).padStart(13, '0')}${String(index).padStart(6, '0')}`,
    createdBy: 'load-test',
    createdAt: now,
    updatedBy: 'load-test',
    updatedAt: now,
  }

  Object.entries(fields).forEach(([key, value]) => entry.set(key, value))

  return { id: fields.id as string, entry }
}

const callApi = async (method: string, path: string, body?: unknown, token?: string) => {
  const response = await fetch(`${apiUrl}${path}`, {
    method,
    headers: {
      'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })

  if (!response.ok) {
    throw new Error(`${method} ${path} failed with ${response.status}`)
  }

  return response.status === 204 ? null : ((await response.json()) as Record<string, any>)
}

const createTestBoard = async () => {
  const email = `load-${randomUUID()}@mirro.test`
  const account = await callApi('POST', '/auth/register', {
    email,
    name: 'Load test',
    password: 'load-test-password',
  })
  const accessToken = account?.token as string
  const board = await callApi('POST', '/boards', { name: 'Load test' }, accessToken)

  return { accessToken, boardId: board?.board.id as string }
}

const seedBoard = async (client: RealtimeClient) => {
  const missing = Math.max(0, objectCount - client.objects.size)
  const batchSize = 250

  for (let start = 0; start < missing; start += batchSize) {
    client.doc.transact(() => {
      for (let index = start; index < Math.min(start + batchSize, missing); index += 1) {
        const { id, entry } = buildSticky(client.objects.size + index - start)

        client.objects.set(id, entry)
      }
    })

    await wait(50)
  }

  await wait(1500)

  return missing
}

const measureLoad = async (boardId: string, accessToken: string) => {
  const startedAt = performance.now()
  const client = await connectClient(boardId, { accessToken })
  const elapsed = performance.now() - startedAt
  const loaded = client.objects.size

  client.close()

  return { elapsed, loaded }
}

const measureLatency = async (clients: RealtimeClient[]) => {
  const latencies: number[] = []

  clients.forEach((client) => {
    client.objects.observeDeep((events, transaction) => {
      if (transaction.local) {
        return
      }

      events.forEach((event) => {
        const sentAt = (event.target as Y.Map<unknown>).get('sentAt')

        if (typeof sentAt === 'number') {
          latencies.push(performance.timeOrigin + performance.now() - sentAt)
        }
      })
    })
  })

  const targetIds = [...(clients[0]?.objects.keys() ?? [])].slice(0, clients.length)

  for (let round = 0; round < roundsPerClient; round += 1) {
    clients.forEach((client, index) => {
      const targetId = targetIds[index]
      const entry = targetId ? client.objects.get(targetId) : undefined

      entry?.set('sentAt', performance.timeOrigin + performance.now())
      entry?.set('x', Math.random() * 1000)
    })

    await wait(100)
  }

  await wait(1000)

  return latencies
}

const run = async () => {
  const { accessToken, boardId } = await createTestBoard()
  const seeder = await connectClient(boardId, { accessToken })

  if (!seeder.isAuthorized) {
    throw new Error(`No write access to board "${boardId}"`)
  }

  const added = await seedBoard(seeder)

  console.log(`Board "${boardId}": added ${added} objects, now ${seeder.objects.size}`)

  const loads = []

  for (let attempt = 0; attempt < 5; attempt += 1) {
    loads.push(await measureLoad(boardId, accessToken))
  }

  const loadTimes = loads.map((load) => load.elapsed)

  console.log(
    `Load ${loads[0]?.loaded ?? 0} objects over WebSocket: median ${percentile(loadTimes, 0.5).toFixed(0)} ms, worst ${Math.max(...loadTimes).toFixed(0)} ms`,
  )

  const clients = await Promise.all(
    Array.from({ length: clientCount }, () => connectClient(boardId, { accessToken })),
  )
  const latencies = await measureLatency(clients)

  console.log(
    `Sync between ${clientCount} editors (${latencies.length} deliveries): median ${percentile(latencies, 0.5).toFixed(1)} ms, p95 ${percentile(latencies, 0.95).toFixed(1)} ms`,
  )

  clients.forEach((client) => client.close())
  seeder.close()

  await callApi('DELETE', `/boards/${boardId}`, undefined, accessToken)

  process.exit(0)
}

run().catch((error: unknown) => {
  console.error(error)

  process.exit(1)
})
