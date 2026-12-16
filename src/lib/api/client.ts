import { env } from '@/config/env'

export type ApiErrorPayload = {
  title?: string
  detail?: string
  status?: number
  errors?: Record<string, string[]>
  message?: string
}

export class ApiError extends Error {
  readonly status: number
  readonly payload?: ApiErrorPayload

  constructor(status: number, message: string, payload?: ApiErrorPayload) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.payload = payload
  }
}

type RequestOptions = {
  method?: string
  body?: unknown
  token?: string | null
  signal?: AbortSignal
  /** Internal flag to prevent infinite refresh retries. */
  _retried?: boolean
  /** Skip auth refresh handling (e.g. login/refresh/logout). */
  skipAuthRefresh?: boolean
}

export type AuthRefreshBridge = {
  getAccessToken: () => string | null
  refreshAccessToken: () => Promise<string | null>
  onAuthFailure: () => void
}

let authBridge: AuthRefreshBridge | null = null

export function configureApiAuthBridge(bridge: AuthRefreshBridge | null) {
  authBridge = bridge
}

async function parsePayload(response: Response): Promise<ApiErrorPayload | unknown | null> {
  const contentType = response.headers.get('content-type') ?? ''
  if (contentType.includes('application/json')) {
    try {
      return await response.json()
    } catch {
      return null
    }
  }
  const text = await response.text().catch(() => '')
  return text ? { message: text } : null
}

function isAuthEndpoint(path: string): boolean {
  return path.startsWith('/api/v1/auth/login') ||
    path.startsWith('/api/v1/auth/refresh') ||
    path.startsWith('/api/v1/auth/logout')
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const url = `${env.apiBaseUrl}${path.startsWith('/') ? path : `/${path}`}`
  const token = options.token ?? authBridge?.getAccessToken() ?? null
  const headers = new Headers()
  headers.set('Accept', 'application/json')
  if (options.body !== undefined) {
    headers.set('Content-Type', 'application/json')
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  let response: Response
  try {
    response = await fetch(url, {
      method: options.method ?? 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: options.signal,
    })
  } catch {
    throw new ApiError(0, 'Network error')
  }

  // Automatic single refresh on 401 for protected requests.
  if (
    response.status === 401 &&
    !options._retried &&
    !options.skipAuthRefresh &&
    !isAuthEndpoint(path) &&
    authBridge
  ) {
    const newToken = await authBridge.refreshAccessToken()
    if (newToken) {
      return apiRequest<T>(path, { ...options, token: newToken, _retried: true })
    }
    authBridge.onAuthFailure()
  }

  const payload = await parsePayload(response)

  if (!response.ok) {
    const err = (payload ?? {}) as ApiErrorPayload
    const message =
      err.detail ||
      err.title ||
      err.message ||
      (response.status === 429 ? 'Too many requests. Please try again later.' : 'Request failed.')
    throw new ApiError(response.status, message, err)
  }

  // Some endpoints return 204.
  if (response.status === 204) return undefined as T
  return payload as T
}
