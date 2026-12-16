import { useTranslation } from 'react-i18next'
import { PageSectionHeading } from '@/components/common/public/PageSectionHeading'
import { serviceProcessSteps, servicesSectionIds } from '../servicesContent'

/** Section 03: how the coaching relationship works. */
export function ServiceProcess() {
  const { t } = useTranslation('pages')

  return (
    <section aria-labelledby={servicesSectionIds.processTitle} className="py-14 sm:py-20">
      <PageSectionHeading
        eyebrow={t('services.process.eyebrow')}
        title={t('services.process.title')}
        titleId={servicesSectionIds.processTitle}
        description={t('services.process.description')}
      />

      <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {serviceProcessSteps.map((step) => (
          <li
            key={step.id}
            className="min-w-0 rounded-card border border-brand-border-subtle bg-brand-background-secondary p-6"
          >
            <span aria-hidden="true" className="text-overline font-bold text-brand-primary">
              {step.number}
            </span>
            <h3 className="mt-6 text-h4 text-brand-text">{t(step.titleKey)}</h3>
            <p className="mt-3 text-body-small text-brand-text-secondary">
              {t(step.descriptionKey)}
            </p>
            <span aria-hidden="true" className="mt-6 block h-px w-10 bg-brand-primary" />
          </li>
        ))}
      </ol>

      <p className="mt-6 max-w-3xl text-caption text-brand-text-muted">
        {t('services.process.note')}
      </p>
    </section>
  )
}
