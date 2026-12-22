import { makeAutoObservable, runInAction } from 'mobx'

import { getErrorMessage, getErrorStatus } from '@/shared/lib/apiClient'
import { authStorage } from '@/shared/lib/authStorage'

import { authService } from '../services/authService'
import type { AuthSession, AuthUser, LoginInput, RegisterInput } from '../services/authService'

export type AuthStatus = 'loading' | 'signedOut' | 'signedIn'

export class AuthStore {
  status: AuthStatus = 'loading'

  user: AuthUser | null = null

  token: string | null = null

  error: string | null = null

  isSubmitting = false

  constructor() {
    makeAutoObservable(this, {}, { autoBind: true })
  }

  get hasIdentity() {
    return this.status === 'signedIn'
  }

  get isGuest() {
    return this.hasIdentity && this.user?.isGuest === true
  }

  get isSignedIn() {
    return this.hasIdentity && !this.isGuest
  }

  async restore() {
    const token = authStorage.getToken()

    if (!token) {
      this.status = 'signedOut'

      return
    }

    try {
      const user = await authService.fetchProfile()

      runInAction(() => {
        this.user = user
        this.token = token
        this.status = 'signedIn'
      })
    } catch (error) {
      runInAction(() => {
        if (getErrorStatus(error) === 401) {
          authStorage.clearToken()
        }

        this.status = 'signedOut'
      })
    }
  }

  login(input: LoginInput) {
    return this.submit(() => authService.login(input))
  }

  register(input: RegisterInput) {
    return this.submit(() => authService.register(input))
  }

  async startGuest() {
    if (this.hasIdentity) {
      return true
    }

    return this.submit(() => authService.startGuest())
  }

  logout() {
    authStorage.clearToken()

    this.user = null
    this.token = null
    this.status = 'signedOut'
  }

  clearError() {
    this.error = null
  }

  private async submit(request: () => Promise<AuthSession>) {
    this.isSubmitting = true
    this.error = null

    try {
      const session = await request()

      authStorage.setToken(session.token)

      runInAction(() => {
        this.user = session.user
        this.token = session.token
        this.status = 'signedIn'
      })

      return true
    } catch (error) {
      runInAction(() => {
        this.error = getErrorMessage(error)
      })

      return false
    } finally {
      runInAction(() => {
        this.isSubmitting = false
      })
    }
  }
}
