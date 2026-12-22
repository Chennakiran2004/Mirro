const tokenKey = 'mirro.accessToken'

let shareToken: string | null = null

export const authStorage = {
  getToken() {
    try {
      return localStorage.getItem(tokenKey)
    } catch {
      return null
    }
  },

  setToken(token: string) {
    try {
      localStorage.setItem(tokenKey, token)
    } catch {
      return
    }
  },

  clearToken() {
    try {
      localStorage.removeItem(tokenKey)
    } catch {
      return
    }
  },

  getShareToken() {
    return shareToken
  },

  setShareToken(token: string | null) {
    shareToken = token
  },
}
