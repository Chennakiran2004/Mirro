import { apiClient } from '@/shared/lib/apiClient'

export type AuthUser = {
  id: string
  email: string
  name: string
  cursorColor: string
  isGuest: boolean
}

export type AuthSession = {
  token: string
  user: AuthUser
}

export type RegisterInput = {
  name: string
  email: string
  password: string
}

export type LoginInput = {
  email: string
  password: string
}

export const authService = {
  async register(input: RegisterInput) {
    const response = await apiClient.post<AuthSession>('/auth/register', input)

    return response.data
  },

  async startGuest() {
    const response = await apiClient.post<AuthSession>('/auth/guest')

    return response.data
  },

  async login(input: LoginInput) {
    const response = await apiClient.post<AuthSession>('/auth/login', input)

    return response.data
  },

  async fetchProfile() {
    const response = await apiClient.get<{ user: AuthUser }>('/me')

    return response.data.user
  },
}
