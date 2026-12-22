const defaultApiPath = '/api'

const defaultRealtimePath = '/collab'

const toWebSocketUrl = (value: string) => {
  if (!value.startsWith('/')) {
    return value
  }

  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'

  return `${protocol}//${window.location.host}${value}`
}

export const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? defaultApiPath

export const realtimeUrl = toWebSocketUrl(import.meta.env.VITE_REALTIME_BASE_URL ?? defaultRealtimePath)
