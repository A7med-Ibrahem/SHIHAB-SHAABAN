// VITE_API_BASE_URL controls where API requests go (no /api suffix).
// - Empty string ""  => same-origin (use Vercel rewrites / reverse proxy). Recommended for Vercel + HTTP-only backend.
// - "http://localhost:5180" => direct local backend (development).
// - "https://api.example.com" => direct backend URL (when backend has HTTPS/CORS).
// If the variable is missing, default to same-origin ("") to avoid silently pointing at production.
const raw = import.meta.env.VITE_API_BASE_URL as string | undefined
const rawApiBaseUrl = raw === undefined ? '' : raw.trim()
const rawSiteUrl = (import.meta.env.VITE_SITE_URL as string | undefined)?.trim() ?? ''

function trimTrailingSlash(value: string): string {
  return value.replace(/\/+$/, '')
}

export const env = {
  /** API base URL (no /api suffix). Empty string means same-origin. */
  apiBaseUrl: trimTrailingSlash(rawApiBaseUrl),
  siteUrl: trimTrailingSlash(rawSiteUrl),
} as const

export function getSiteUrl(): string {
  if (env.siteUrl) return env.siteUrl
  if (typeof window !== 'undefined') return window.location.origin
  return ''
}
