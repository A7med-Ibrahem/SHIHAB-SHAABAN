import { DEFAULT_LOCALE, getIntlLocale } from '@/i18n/locale'
import type { AppLocale } from '@/types/i18n'

export const DEFAULT_CURRENCY = 'EGP'

export const DEFAULT_DATE_OPTIONS: Intl.DateTimeFormatOptions = { dateStyle: 'medium' }

export function formatNumber(
  value: number,
  locale: AppLocale = DEFAULT_LOCALE,
  options?: Intl.NumberFormatOptions,
): string {
  return new Intl.NumberFormat(getIntlLocale(locale), options).format(value)
}

export function formatCurrency(
  value: number,
  locale: AppLocale = DEFAULT_LOCALE,
  currency: string = DEFAULT_CURRENCY,
): string {
  return new Intl.NumberFormat(getIntlLocale(locale), {
    style: 'currency',
    currency,
  }).format(value)
}

export function formatDate(
  value: Date | string | number,
  locale: AppLocale = DEFAULT_LOCALE,
  options: Intl.DateTimeFormatOptions = DEFAULT_DATE_OPTIONS,
): string {
  return new Intl.DateTimeFormat(getIntlLocale(locale), options).format(new Date(value))
}
