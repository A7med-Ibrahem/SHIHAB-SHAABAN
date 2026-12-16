import type { AppLocale } from '@/types/i18n'
import i18next from 'i18next'
import { initReactI18next } from 'react-i18next'
import { readStoredLocale, storeLocale, supportedLocales } from './locale'
import { ar } from './locales/ar'
import { en } from './locales/en'
import { defaultNamespace, namespaces } from './namespaces'

export { DEFAULT_LOCALE, LANGUAGE_STORAGE_KEY } from './locale'
export { supportedLocales }

/** Read once at module load so the first render already uses the saved locale. */
export const initialLocale: AppLocale = readStoredLocale()

/** The application's single i18next instance. */
export const i18n = i18next.createInstance()

void i18n.use(initReactI18next).init({
  resources: { en, ar },
  lng: initialLocale,
  fallbackLng: 'en',
  supportedLngs: [...supportedLocales],
  ns: [...namespaces],
  defaultNS: defaultNamespace,
  interpolation: {
    escapeValue: false,
  },
})

/** Changes the active language without a reload and persists the preference. */
export async function setAppLocale(locale: AppLocale): Promise<void> {
  if (i18n.resolvedLanguage === locale || i18n.language === locale) return

  await i18n.changeLanguage(locale)
  storeLocale(locale)
}
