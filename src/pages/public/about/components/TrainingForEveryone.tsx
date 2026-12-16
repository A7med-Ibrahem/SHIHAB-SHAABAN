import { useTranslation } from 'react-i18next'
import { AboutIcon } from '../AboutIcon'
import { AboutSectionHeading } from '../AboutSectionHeading'
import { aboutSectionIds, everyonePoints } from '../aboutContent'

/** Section 06: inclusive messaging without medical or outcome claims. */
export function TrainingForEveryone() {
  const { t } = useTranslation('public')

  return (
    <section
      aria-labelledby={aboutSectionIds.everyoneTitle}
      className="border-y border-brand-border-subtle bg-brand-background-secondary py-14 sm:py-20"
    >
      <AboutSectionHeading
        align="center"
        eyebrow={t('about.everyone.eyebrow')}
        title={t('about.everyone.title')}
        titleId={aboutSectionIds.everyoneTitle}
        description={t('about.everyone.description')}
      />

      <ul className="mx-auto mt-10 grid max-w-5xl divide-y divide-brand-border-subtle overflow-hidden rounded-card border border-brand-border-subtle bg-brand-background-elevated md:grid-cols-3 md:divide-x md:divide-y-0">
        {everyonePoints.map((point) => (
          <li key={point.id} className="min-w-0 p-6 sm:p-8">
            <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-md border border-brand-border bg-brand-background-secondary text-brand-primary">
              <AboutIcon name={point.icon ?? 'goals'} className="size-5" />
            </span>
            <h3 className="mt-5 break-words text-h4 text-brand-text">{t(point.titleKey)}</h3>
            <p className="mt-2 text-body-small text-brand-text-secondary">
              {t(point.descriptionKey)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}
