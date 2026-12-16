import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { routePaths } from '@/routes/routePaths'
import { HomeSectionHeading } from './HomeSectionHeading'

const stepKeys = [
  {
    key: 'conversation',
    titleKey: 'home.programs.steps.conversationTitle',
    descriptionKey: 'home.programs.steps.conversationDescription',
  },
  {
    key: 'direction',
    titleKey: 'home.programs.steps.directionTitle',
    descriptionKey: 'home.programs.steps.directionDescription',
  },
  {
    key: 'consistency',
    titleKey: 'home.programs.steps.consistencyTitle',
    descriptionKey: 'home.programs.steps.consistencyDescription',
  },
] as const

const programsLinkClass =
  'inline-flex min-h-10 items-center justify-center rounded-md bg-brand-primary px-4 text-label font-semibold text-brand-text transition-colors duration-150 motion-reduce:transition-none hover:bg-brand-primary-hover focus-visible:shadow-focus focus-visible:outline-none'

/** Neutral preview of the coaching process. No program names, prices, or outcomes. */
export function ProgramsPreview() {
  const { t } = useTranslation('public')

  return (
    <section
      aria-labelledby="home-programs-title"
      className="border-y border-brand-border-subtle bg-brand-background-secondary py-14 sm:py-20"
    >
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
        <div className="min-w-0">
          <HomeSectionHeading
            eyebrow={t('home.programs.eyebrow')}
            title={t('home.programs.title')}
            titleId="home-programs-title"
            description={t('home.programs.description')}
          />
          <p className="mt-6 text-body-small text-brand-text-muted">
            {t('home.programs.note')}
          </p>
          <div className="mt-6">
            <Link to={routePaths.public.programs} className={programsLinkClass}>
              {t('home.programs.cta')}
            </Link>
          </div>
        </div>

        <ol className="min-w-0 border-s border-brand-border-subtle ps-6 sm:ps-8">
          {stepKeys.map((step, index) => (
            <li key={step.key} className="border-b border-brand-border-subtle py-5 first:pt-0 last:border-b-0 last:pb-0">
              <div className="flex items-baseline gap-4">
                <span aria-hidden="true" className="text-overline font-bold text-brand-primary">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="text-h4 text-brand-text">{t(step.titleKey)}</h3>
              </div>
              <p className="mt-2 ps-10 text-body-small text-brand-text-secondary">
                {t(step.descriptionKey)}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
