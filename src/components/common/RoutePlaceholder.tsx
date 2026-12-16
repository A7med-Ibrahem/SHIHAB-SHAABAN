import { useTranslation } from 'react-i18next'

interface RoutePlaceholderProps {
  readonly titleKey: string
  readonly descriptionKey?: string
}

/** Neutral structural placeholder for routes whose UI is implemented later. */
export function RoutePlaceholder({ titleKey, descriptionKey }: RoutePlaceholderProps) {
  const { t } = useTranslation()

  return (
    <section className="text-start">
      <h1 className="text-h2 text-brand-text">{t(titleKey)}</h1>
      {descriptionKey && (
        <p className="mt-3 max-w-2xl text-body-small text-brand-text-secondary">
          {t(descriptionKey)}
        </p>
      )}
    </section>
  )
}
