import { useTranslation } from 'react-i18next'
import { PageSectionHeading } from '@/components/common/public/PageSectionHeading'
import { serviceAudiencePoints, servicesSectionIds } from '../servicesContent'

/** Section 05: who the services are designed for. */
export function ServiceAudience() {
  const { t } = useTranslation('pages')

  return (
    <section aria-labelledby={servicesSectionIds.audienceTitle} className="py-14 sm:py-20">
      <PageSectionHeading
        eyebrow={t('services.audience.eyebrow')}
        title={t('services.audience.title')}
        titleId={servicesSectionIds.audienceTitle}
        description={t('services.audience.description')}
      />

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {serviceAudiencePoints.map((point, index) => (
          <article
            key={point.id}
            className="min-w-0 rounded-card border border-brand-border-subtle bg-brand-background-secondary p-6"
          >
            <span aria-hidden="true" className="text-overline font-bold text-brand-primary">
              {String(index + 1).padStart(2, '0')}
            </span>
            <h3 className="mt-5 text-h4 text-brand-text">{t(point.titleKey)}</h3>
            <p className="mt-3 text-body-small text-brand-text-secondary">
              {t(point.descriptionKey)}
            </p>
          </article>
        ))}
      </div>

      <p className="mt-6 max-w-3xl text-caption text-brand-text-muted">
        {t('services.audience.note')}
      </p>
    </section>
  )
}
