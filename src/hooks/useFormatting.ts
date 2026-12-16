import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { normalizeLocale } from '@/i18n/locale'
import type { AppLocale } from '@/types/i18n'
import { formatCurrency, formatDate, formatNumber } from '@/utils/formatting'

/** Binds the formatting helpers to the active locale for use in components. */
export function useFormatting() {
  const { i18n } = useTranslation()
  const locale: AppLocale = normalizeLocale(i18n.resolvedLanguage ?? i18n.language)

  return useMemo(
    () => ({
      locale,
      formatNumber: (value: number, options?: Intl.NumberFormatOptions) =>
        formatNumber(value, locale, options),
      formatCurrency: (value: number) => formatCurrency(value, locale),
      formatDate: (value: Date | string | number, options?: Intl.DateTimeFormatOptions) =>
        formatDate(value, locale, options),
    }),
    [locale],
  )
}
