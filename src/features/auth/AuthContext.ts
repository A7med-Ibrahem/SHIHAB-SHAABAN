import { createContext } from 'react'
import type { AuthSource } from './types'

export const AuthContext = createContext<AuthSource>({
  state: { status: 'unauthenticated', user: null, accessToken: null },
  async login() {
    throw new Error('AuthProvider is not mounted')
  },
  async logout() {},
  async refreshSession() {
    return false
  },
})
