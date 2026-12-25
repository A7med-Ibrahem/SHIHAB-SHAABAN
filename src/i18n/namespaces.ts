export const defaultNamespace = 'translation'

export const namespaces = [
  defaultNamespace,
  'common',
  'navigation',
  'language',
  'brand',
  'ui',
  'public',
  'coach',
  'client',
  'pages',
  'phase2',
  'phase3',
] as const

export type TranslationNamespace = (typeof namespaces)[number]
