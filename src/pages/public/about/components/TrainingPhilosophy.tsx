import { useTranslation } from 'react-i18next'
import { AboutIcon } from '../AboutIcon'
import { AboutImagePlaceholder } from '../AboutImagePlaceholder'
import { AboutSectionHeading } from '../AboutSectionHeading'
import { aboutSectionIds, imageReservations, philosophyPrinciples } from '../aboutContent'

/** Section 03: four principles presented as an editorial ruled list. */
export function TrainingPhilosophy() {
  const { t } = useTranslation('public')

  return (
    <section aria-labelledby={aboutSectionIds.philosophyTitle} className="py-14 sm:py-20">
      <AboutSectionHeading
        eyebrow={t('about.philosophy.eyebrow')}
        title={t('about.philosophy.title')}
        titleId={aboutSectionIds.philosophyTitle}
        description={t('about.philosophy.description')}
      />

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-14">
        <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <AboutImagePlaceholder reservation={imageReservations.philosophy} />
        </div>

        <ol className="min-w-0">
          {philosophyPrinciples.map((principle, index) => (
            <li
              key={principle.id}
              className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-4 border-b border-brand-border-subtle py-6 first:pt-0 last:border-b-0 last:pb-0 sm:gap-6"
            >
              <div className="flex flex-col items-center gap-3">
                <span aria-hidden="true" className="text-overline font-bold text-brand-primary">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md border border-brand-border bg-brand-background-secondary text-brand-primary">
                  <AboutIcon name={principle.icon ?? 'individual'} />
                </span>
              </div>

              <div className="min-w-0">
                <h3 className="break-words text-h4 text-brand-text">{t(principle.titleKey)}</h3>
                <p className="mt-2 text-body-small text-brand-text-secondary">
                  {t(principle.descriptionKey)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
