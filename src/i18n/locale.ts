import type { AppLocale, IntlLocale, LocaleDirection } from '@/types/i18n'

export const DEFAULT_LOCALE: AppLocale = 'en'

export const LANGUAGE_STORAGE_KEY = 'shihab-language'

export const supportedLocales = ['en', 'ar'] as const

const intlLocales: Record<AppLocale, IntlLocale> = {
  en: 'en-US',
  ar: 'ar-EG',
}

const directions: Record<AppLocale, LocaleDirection> = {
  en: 'ltr',
  ar: 'rtl',
}

export function isAppLocale(value: unknown): value is AppLocale {
  return value === 'en' || value === 'ar'
}

/** Accepts stored/URL values such as "ar-EG" and maps them to a supported locale. */
export function normalizeLocale(value: string | undefined): AppLocale {
  const base = value?.split('-')[0]?.toLowerCase()
  return isAppLocale(base) ? base : DEFAULT_LOCALE
}

/** Never infers a language from the browser; first visit is always English. */
export function readStoredLocale(): AppLocale {
  if (typeof window === 'undefined') return DEFAULT_LOCALE

  try {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY)
    return isAppLocale(stored) ? stored : DEFAULT_LOCALE
  } catch {
    return DEFAULT_LOCALE
  }
}

export function storeLocale(locale: AppLocale): void {
  if (typeof window === 'undefined') return

  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, locale)
  } catch {
    // Storage can be disabled or full; the in-memory language still works.
  }
}

export function getDirection(locale: AppLocale): LocaleDirection {
  return directions[locale]
}

export function getIntlLocale(locale: AppLocale): IntlLocale {
  return intlLocales[locale]
}
