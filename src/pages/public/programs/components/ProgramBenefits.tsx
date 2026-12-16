import { useTranslation } from 'react-i18next'
import { PageSectionHeading } from '@/components/common/public/PageSectionHeading'
import { programBenefits, programsSectionIds } from '../programsContent'

/** Section 05: practical benefits of a structured program. */
export function ProgramBenefits() {
  const { t } = useTranslation('pages')

  return (
    <section aria-labelledby={programsSectionIds.benefitsTitle} className="py-14 sm:py-20">
      <PageSectionHeading
        eyebrow={t('programs.benefits.eyebrow')}
        title={t('programs.benefits.title')}
        titleId={programsSectionIds.benefitsTitle}
        description={t('programs.benefits.description')}
      />

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {programBenefits.map((benefit, index) => (
          <article
            key={benefit.id}
            className="min-w-0 rounded-card border border-brand-border-subtle bg-brand-background-secondary p-6"
          >
            <span aria-hidden="true" className="text-overline font-bold text-brand-primary">
              {String(index + 1).padStart(2, '0')}
            </span>
            <h3 className="mt-5 text-h4 text-brand-text">{t(benefit.titleKey)}</h3>
            <p className="mt-3 text-body-small text-brand-text-secondary">
              {t(benefit.descriptionKey)}
            </p>
          </article>
        ))}
      </div>
    </section>
  )
}
