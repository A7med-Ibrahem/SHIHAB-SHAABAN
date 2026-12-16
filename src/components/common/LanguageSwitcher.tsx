import { useRef, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { setAppLocale } from '@/i18n'
import { getDirection, normalizeLocale } from '@/i18n/locale'
import type { AppLocale } from '@/types/i18n'

const options = [
  { locale: 'ar', codeKey: 'codeAr', labelKey: 'arabic' },
  { locale: 'en', codeKey: 'codeEn', labelKey: 'english' },
] as const satisfies ReadonlyArray<{
  locale: AppLocale
  codeKey: string
  labelKey: string
}>

/** Compact AR / EN toggle. Native buttons provide Tab and Enter/Space support. */
export function LanguageSwitcher() {
  const { t, i18n } = useTranslation('language')
  const activeLocale = normalizeLocale(i18n.resolvedLanguage ?? i18n.language)
  const buttons = useRef<Array<HTMLButtonElement | null>>([])

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return

    event.preventDefault()
    const isRtl = getDirection(activeLocale) === 'rtl'
    const movesForward = isRtl ? event.key === 'ArrowLeft' : event.key === 'ArrowRight'
    const currentIndex = options.findIndex((option) => option.locale === activeLocale)
    const nextIndex =
      (currentIndex + (movesForward ? 1 : -1) + options.length) % options.length
    const nextLocale = options[nextIndex]?.locale

    if (nextLocale) {
      void setAppLocale(nextLocale)
      buttons.current[nextIndex]?.focus()
    }
  }

  return (
    <div
      role="group"
      aria-label={t('changeLanguage')}
      onKeyDown={handleKeyDown}
      className="inline-flex items-center gap-0.5 rounded-full border border-brand-border bg-brand-surface p-1 shadow-subtle"
    >
      {options.map((option, index) => {
        const isActive = option.locale === activeLocale

        return (
          <span key={option.locale} className="inline-flex items-center gap-0.5">
            {index > 0 && (
              <span aria-hidden="true" className="px-0.5 text-caption text-brand-text-muted">
                /
              </span>
            )}
            <button
              ref={(node) => {
                buttons.current[index] = node
              }}
              type="button"
              aria-label={t(option.labelKey)}
              aria-pressed={isActive}
              onClick={() => {
                void setAppLocale(option.locale)
              }}
              className={`rounded-full px-2 py-1 text-caption font-semibold transition-colors sm:px-3 sm:text-label ${
                isActive
                  ? 'bg-brand-primary text-brand-text'
                  : 'text-brand-text-secondary hover:bg-brand-surface-elevated hover:text-brand-text'
              }`}
            >
              {t(option.codeKey)}
            </button>
          </span>
        )
      })}
    </div>
  )
}
