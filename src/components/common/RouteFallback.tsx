import { useTranslation } from 'react-i18next'
import { Spinner } from '@/components/ui'

/** Accessible loading fallback for lazy-loaded route pages. */
export function RouteFallback() {
  const { t } = useTranslation('common')

  return (
    <div
      className="flex min-h-48 items-center justify-center py-8"
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={t('loading')}
    >
      <Spinner size="lg" decorative />
      <span className="sr-only">{t('loading')}</span>
    </div>
  )
}
