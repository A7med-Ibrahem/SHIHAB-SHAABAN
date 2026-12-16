import { useTranslation } from 'react-i18next'
import { PageSectionHeading } from '@/components/common/public/PageSectionHeading'
import { programProcessSteps, programsSectionIds } from '../programsContent'

/** Section 04: how coaching works from first conversation to review. */
export function ProgramProcess() {
  const { t } = useTranslation('pages')

  return (
    <section aria-labelledby={programsSectionIds.processTitle} className="py-14 sm:py-20">
      <PageSectionHeading
        eyebrow={t('programs.process.eyebrow')}
        title={t('programs.process.title')}
        titleId={programsSectionIds.processTitle}
        description={t('programs.process.description')}
      />

      <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {programProcessSteps.map((step) => (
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
    </section>
  )
}
