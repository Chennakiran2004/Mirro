import assert from 'node:assert/strict'

import { connectClient, wait } from './realtimeClient'

const apiUrl = process.env.API_URL ?? 'http://localhost:4000/api'

type ApiResult = {
  status: number
  data: any
}

const call = async (method: string, path: string, body?: unknown, token?: string): Promise<ApiResult> => {
  const response = await fetch(`${apiUrl}${path}`, {
    method,
    headers: {
      'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })

  const text = await response.text()

  return { status: response.status, data: text ? JSON.parse(text) : null }
}

const registerUser = async (name: string) => {
  const email = `${name.toLowerCase()}-${Date.now()}@smoke.test`
  const result = await call('POST', '/auth/register', { email, name, password: 'smoke-test-password' })

  assert.equal(result.status, 201, 'register succeeds')

  return { email, token: result.data.token as string, id: result.data.user.id as string }
}

const run = async () => {
  const owner = await registerUser('Owner')
  const viewer = await registerUser('Viewer')

  const board = await call('POST', '/boards', { name: 'Smoke test' }, owner.token)
  const boardId = board.data.board.id as string

  assert.equal((await call('GET', `/boards/${boardId}/access`)).status, 401, 'anonymous access is refused')
  assert.equal((await call('GET', `/boards/${boardId}/access`, undefined, viewer.token)).status, 403, 'a stranger is refused')

  await call('POST', `/boards/${boardId}/members`, { email: viewer.email, role: 'VIEWER' }, owner.token)

  const viewerCreate = await call('POST', `/boards/${boardId}/objects`, { type: 'sticky', x: 0, y: 0 }, viewer.token)

  assert.equal(viewerCreate.status, 403, 'a viewer cannot create objects through REST')

  const ownerClient = await connectClient(boardId, { accessToken: owner.token })
  const viewerClient = await connectClient(boardId, { accessToken: viewer.token })
  const anonymousClient = await connectClient(boardId)

  assert.equal(ownerClient.isAuthorized, true, 'the owner connects')
  assert.equal(viewerClient.isAuthorized, true, 'the viewer connects')
  assert.equal(anonymousClient.isAuthorized, false, 'an anonymous socket is refused')

  const created = await call('POST', `/boards/${boardId}/objects`, { type: 'sticky', x: 100, y: 100, text: 'From REST' }, owner.token)
  const objectId = created.data.id as string

  await wait(500)

  assert.equal(ownerClient.objects.has(objectId), true, 'a REST write reaches a connected editor')
  assert.equal(viewerClient.objects.has(objectId), true, 'a REST write reaches a connected viewer')

  viewerClient.objects.delete(objectId)

  await wait(500)

  assert.equal(ownerClient.objects.has(objectId), true, 'a viewer socket cannot change the board')

  const version = await call('POST', `/boards/${boardId}/versions`, { name: 'Checkpoint' }, owner.token)

  await call('DELETE', `/boards/${boardId}/objects/${objectId}`, undefined, owner.token)
  await call('POST', `/boards/${boardId}/versions/${version.data.version.id}/restore`, undefined, owner.token)
  await wait(500)

  assert.equal(ownerClient.objects.has(objectId), true, 'restore brings a deleted object back for connected clients')

  await call('PATCH', `/boards/${boardId}/members/${viewer.id}`, { role: 'COMMENTER' }, owner.token)
  await call('POST', `/boards/${boardId}/threads`, { text: 'Please check @Viewer', objectId }, owner.token)

  const notifications = await call('GET', '/notifications', undefined, viewer.token)

  assert.equal(notifications.data.unreadCount, 1, 'a mention creates a notification')

  ownerClient.close()
  viewerClient.close()
  anonymousClient.close()

  await call('DELETE', `/boards/${boardId}`, undefined, owner.token)

  console.log('Smoke test passed')

  process.exit(0)
}

run().catch((error: unknown) => {
  console.error(error)

  process.exit(1)
})
