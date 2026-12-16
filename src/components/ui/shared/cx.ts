export type ClassValue = string | false | null | undefined

/** Joins conditional static class names without adding a styling dependency. */
export function cx(...values: ClassValue[]): string {
  return values.filter(Boolean).join(' ')
}
