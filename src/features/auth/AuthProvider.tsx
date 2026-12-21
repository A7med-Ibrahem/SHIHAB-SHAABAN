import { useCallback, useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react'
import { apiRequest, ApiError, configureApiAuthBridge } from '@/lib/api/client'
import { AuthContext } from './AuthContext'
import { clearAuthStorage, getStoredRefreshToken, storeAuth } from './authStorage'
import type { AuthState, AuthUser } from './types'

type AuthResponse = {
  accessToken: string
  accessTokenExpiresAtUtc: string
  user: AuthUser
  refreshToken?: string | null
}

function normalizeUser(user: AuthUser): AuthUser {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role.toLowerCase() as AuthUser['role'],
    isActive: user.isActive,
    mustChangePassword: Boolean(user.mustChangePassword),
  }
}

const unauthenticated: AuthState = { status: 'unauthenticated', user: null, accessToken: null }

export function AuthProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<AuthState>({ status: 'pending', user: null })
  const refreshInFlight = useRef<Promise<boolean> | null>(null)
  const accessTokenRef = useRef<string | null>(null)

  const applyUnauthenticated = useCallback(() => {
    clearAuthStorage()
    accessTokenRef.current = null
    setState(unauthenticated)
  }, [])

  const refreshSession = useCallback(async (): Promise<boolean> => {
    if (refreshInFlight.current) return refreshInFlight.current

    const task = (async () => {
      const refreshToken = getStoredRefreshToken()
      if (!refreshToken) {
        applyUnauthenticated()
        return false
      }

      try {
        const data = await apiRequest<AuthResponse>('/api/v1/auth/refresh', {
          method: 'POST',
          body: { refreshToken },
          skipAuthRefresh: true,
        })
        const user = normalizeUser(data.user)
        storeAuth(data.accessToken, data.refreshToken ?? refreshToken, user)
        accessTokenRef.current = data.accessToken
        setState({ status: 'authenticated', user, accessToken: data.accessToken })
        return true
      } catch {
        applyUnauthenticated()
        return false
      }
    })()

    refreshInFlight.current = task
    try {
      return await task
    } finally {
      refreshInFlight.current = null
    }
  }, [applyUnauthenticated])

  // Bridge for the API client so any protected request can auto-refresh once.
  useEffect(() => {
    configureApiAuthBridge({
      getAccessToken: () => accessTokenRef.current,
      refreshAccessToken: async () => {
        const ok = await refreshSession()
        return ok ? accessTokenRef.current : null
      },
      onAuthFailure: () => {
        applyUnauthenticated()
      },
    })
    return () => configureApiAuthBridge(null)
  }, [refreshSession, applyUnauthenticated])

  useEffect(() => {
    let mounted = true

    async function restore() {
      const refreshToken = getStoredRefreshToken()
      if (!refreshToken) {
        if (mounted) setState(unauthenticated)
        return
      }

      const ok = await refreshSession()
      if (!ok && mounted) {
        setState(unauthenticated)
      }
    }

    void restore()
    return () => {
      mounted = false
    }
  }, [refreshSession])

  const login = useCallback(async (email: string, password: string): Promise<AuthUser> => {
    try {
      const data = await apiRequest<AuthResponse>('/api/v1/auth/login', {
        method: 'POST',
        body: { email, password },
        skipAuthRefresh: true,
      })
      const user = normalizeUser(data.user)
      storeAuth(data.accessToken, data.refreshToken ?? null, user)
      accessTokenRef.current = data.accessToken
      setState({ status: 'authenticated', user, accessToken: data.accessToken })
      return user
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        throw new Error('INVALID_CREDENTIALS', { cause: error })
      }
      if (error instanceof ApiError && error.status === 429) {
        throw new Error('RATE_LIMITED', { cause: error })
      }
      if (error instanceof ApiError && error.status === 0) {
        throw new Error('NETWORK_ERROR', { cause: error })
      }
      throw new Error('LOGIN_FAILED', { cause: error })
    }
  }, [])

  const logout = useCallback(async (): Promise<void> => {
    const refreshToken = getStoredRefreshToken()
    try {
      if (refreshToken) {
        await apiRequest<void>('/api/v1/auth/logout', {
          method: 'POST',
          body: { refreshToken },
          skipAuthRefresh: true,
        })
      }
    } catch {
      // Local logout still proceeds.
    } finally {
      applyUnauthenticated()
    }
  }, [applyUnauthenticated])

  const value = useMemo(
    () => ({ state, login, logout, refreshSession }),
    [state, login, logout, refreshSession],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
