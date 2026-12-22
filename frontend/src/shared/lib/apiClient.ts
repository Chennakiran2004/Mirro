import axios, { isAxiosError } from 'axios'

import { authStorage } from './authStorage'
import { apiBaseUrl } from './endpoints'

type ApiErrorBody = {
  error?: {
    message?: string
    details?: Array<{ field?: string; message?: string }>
  }
}

export const apiClient = axios.create({
  baseURL: apiBaseUrl,
  timeout: 10000,
})

apiClient.interceptors.request.use((config) => {
  const token = authStorage.getToken()
  const shareToken = authStorage.getShareToken()

  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`)
  }

  if (shareToken) {
    config.headers.set('x-share-token', shareToken)
  }

  return config
})

export const getErrorStatus = (error: unknown) => (isAxiosError(error) ? error.response?.status : undefined)

export const getErrorMessage = (error: unknown, fallback = 'Something went wrong. Try again.') => {
  if (!isAxiosError<ApiErrorBody>(error)) {
    return fallback
  }

  if (!error.response) {
    return 'The server cannot be reached. Check that the backend is running.'
  }

  const body = error.response.data?.error
  const [firstDetail] = body?.details ?? []

  if (firstDetail?.message) {
    return firstDetail.field ? `${firstDetail.field}: ${firstDetail.message}` : firstDetail.message
  }

  return body?.message ?? fallback
}
