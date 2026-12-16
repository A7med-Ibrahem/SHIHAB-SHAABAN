const rawApiBaseUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ?? ''
const rawSiteUrl = (import.meta.env.VITE_SITE_URL as string | undefined)?.trim() ?? ''

function trimTrailingSlash(value: string): string {
  return value.replace(/\/+$/, '')
}

export const env = {
  apiBaseUrl: trimTrailingSlash(rawApiBaseUrl),
  siteUrl: trimTrailingSlash(rawSiteUrl),
} as const

export function getSiteUrl(): string {
  if (env.siteUrl) return env.siteUrl
  if (typeof window !== 'undefined') return window.location.origin
  return ''
}
