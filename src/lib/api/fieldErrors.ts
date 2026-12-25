import type { ApiErrorPayload } from './client'

export type FieldErrorMode = 'leaf' | 'path'

function camelCaseSegment(segment: string): string {
  const cleaned = segment.replace(/\[[^\]]*\]$/, '')
  if (!cleaned) return ''
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(cleaned)) return cleaned
  return cleaned.charAt(0).toLowerCase() + cleaned.slice(1)
}

/**
 * Normalizes ASP.NET ProblemDetails error keys into camelCase form field names.
 * Handles keys such as `email`, `HeightCm`, `$.trainingLocation`, and `request`.
 * In `path` mode nested keys are preserved (e.g. `days.exercises.0.repsMin`,
 * `setLogs.<dayExerciseId>.<setNumber>`) so deeply nested forms can map errors
 * to the exact input that failed.
 */
export function normalizeFieldKey(rawKey: string, mode: FieldErrorMode = 'leaf'): string | null {
  const cleaned = rawKey.trim().replace(/^\$\.?/, '').replace(/\[(\d+)\]/g, '.$1')
  if (!cleaned) return null

  const segments = cleaned.split('.').filter(Boolean)
  if (segments[0]?.toLowerCase() === 'request') segments.shift()
  if (segments.length === 0) return null

  if (mode === 'leaf') {
    return camelCaseSegment(segments[segments.length - 1]) || null
  }

  const normalized = segments.map(camelCaseSegment)
  return normalized.every(Boolean) ? normalized.join('.') : null
}

export function apiFieldErrors<T extends string>(
  payload: ApiErrorPayload | null | undefined,
  mode: FieldErrorMode = 'leaf',
): Partial<Record<T, string>> {
  const result: Partial<Record<T, string>> = {}
  const errors = payload?.errors
  if (!errors) return result

  for (const [key, messages] of Object.entries(errors)) {
    const field = normalizeFieldKey(key, mode)
    if (!field) continue

    const message = Array.isArray(messages) ? messages[0] : messages
    if (!message) continue

    result[field as T] = String(message)
  }

  return result
}

/** Returns the first validation message from an API error payload, if any. */
export function firstApiError(payload: ApiErrorPayload | null | undefined): string | null {
  const errors = payload?.errors
  if (!errors) return payload?.detail ?? payload?.title ?? null
  for (const messages of Object.values(errors)) {
    const message = Array.isArray(messages) ? messages[0] : messages
    if (message) return String(message)
  }
  return payload?.detail ?? payload?.title ?? null
}
