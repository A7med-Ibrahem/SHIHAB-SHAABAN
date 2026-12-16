import { brand } from '@/config/brand'
import type { AppLocale } from '@/types/i18n'
import { getDirection, normalizeLocale } from './locale'

/**
 * The only layer that writes language, direction, and the active font stack
 * to the document. Called once before render and again on language changes.
 */
export function applyDocumentLanguage(language: string | undefined): void {
  const locale: AppLocale = normalizeLocale(language)
  const root = document.documentElement

  root.lang = locale
  root.dir = getDirection(locale)
  root.style.setProperty(
    '--brand-font-active',
    locale === 'ar' ? brand.typography.arabicStack : brand.typography.englishStack,
  )
}
