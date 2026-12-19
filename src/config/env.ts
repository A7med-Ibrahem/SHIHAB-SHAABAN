const DEFAULT_API_BASE_URL = 'http://shihab-shaaban.flyasp.net'

const rawApiBaseUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() || DEFAULT_API_BASE_URL
const rawSiteUrl = (import.meta.env.VITE_SITE_URL as string | undefined)?.trim() ?? ''

function trimTrailingSlash(value: string): string {
  return value.replace(/\/+$/, '')
}

export const env = {
  /** Production API base URL (no /api suffix). Override with VITE_API_BASE_URL. */
  apiBaseUrl: trimTrailingSlash(rawApiBaseUrl),
  siteUrl: trimTrailingSlash(rawSiteUrl),
} as const

export function getSiteUrl(): string {
  if (env.siteUrl) return env.siteUrl
  if (typeof window !== 'undefined') return window.location.origin
  return ''
}
