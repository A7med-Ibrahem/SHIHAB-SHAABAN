import { useTranslation } from 'react-i18next'
import { AboutIcon } from '../AboutIcon'
import { AboutSectionHeading } from '../AboutSectionHeading'
import { aboutSectionIds, coachingSteps } from '../aboutContent'

/** Section 04: a connected, semantic four-step coaching journey. */
export function CoachingApproach() {
  const { t } = useTranslation('public')

  return (
    <section
      aria-labelledby={aboutSectionIds.approachTitle}
      className="border-y border-brand-border-subtle bg-brand-background-secondary py-14 sm:py-20"
    >
      <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
        <div className="min-w-0">
          <AboutSectionHeading
            eyebrow={t('about.approach.eyebrow')}
            title={t('about.approach.title')}
            titleId={aboutSectionIds.approachTitle}
            description={t('about.approach.description')}
          />
          <p className="mt-7 max-w-md border-s-2 border-brand-primary ps-4 text-body-small text-brand-text-secondary">
            {t('about.approach.note')}
          </p>
        </div>

        <ol className="min-w-0">
          {coachingSteps.map((step, index) => (
            <li
              key={step.id}
              className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-4 sm:gap-6"
            >
              <div className="flex flex-col items-center">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-brand-border bg-brand-background-elevated text-brand-primary">
                  <AboutIcon name={step.icon ?? 'understand'} />
                </span>
                {index < coachingSteps.length - 1 && (
                  <span aria-hidden="true" className="mt-3 w-px flex-1 bg-brand-border-subtle" />
                )}
              </div>

              <div className={`min-w-0 ${index < coachingSteps.length - 1 ? 'pb-10' : ''}`}>
                <span className="text-overline font-bold text-brand-primary">{step.number}</span>
                <h3 className="mt-2 break-words text-h4 text-brand-text">{t(step.titleKey)}</h3>
                <p className="mt-2 text-body-small text-brand-text-secondary">
                  {t(step.descriptionKey)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
