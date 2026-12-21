import type { ApiErrorPayload } from './client'

/**
 * Normalizes ASP.NET ProblemDetails error keys into camelCase form field names.
 * Handles keys such as `email`, `HeightCm`, `$.trainingLocation`, and `request`.
 */
function normalizeFieldKey(rawKey: string): string | null {
  const key = rawKey.trim()
  if (!key || key.toLowerCase() === 'request') return null

  const lastSegment = key.split('.').pop() ?? key
  const field = lastSegment.replace(/\[[^\]]*\]$/, '').replace(/^\$/, '')
  if (!field) return null

  return field.charAt(0).toLowerCase() + field.slice(1)
}

export function apiFieldErrors<T extends string>(
  payload: ApiErrorPayload | null | undefined,
): Partial<Record<T, string>> {
  const result: Partial<Record<T, string>> = {}
  const errors = payload?.errors
  if (!errors) return result

  for (const [key, messages] of Object.entries(errors)) {
    const field = normalizeFieldKey(key)
    if (!field) continue

    const message = Array.isArray(messages) ? messages[0] : messages
    if (!message) continue

    result[field as T] = String(message)
  }

  return result
}
