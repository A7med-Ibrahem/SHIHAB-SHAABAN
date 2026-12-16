import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { routePaths } from '@/routes/routePaths'
import { HomeSectionHeading } from './HomeSectionHeading'

const serviceItems = [
  {
    key: 'online',
    titleKey: 'home.services.onlineTitle',
    descriptionKey: 'home.services.onlineDescription',
  },
  {
    key: 'offline',
    titleKey: 'home.services.offlineTitle',
    descriptionKey: 'home.services.offlineDescription',
  },
  {
    key: 'individual',
    titleKey: 'home.services.individualTitle',
    descriptionKey: 'home.services.individualDescription',
  },
] as const

const servicesLinkClass =
  'inline-flex min-h-10 items-center justify-center rounded-md border border-brand-border-strong px-4 text-label font-semibold text-brand-text transition-colors duration-150 motion-reduce:transition-none hover:border-brand-border hover:bg-brand-surface-muted focus-visible:shadow-focus focus-visible:outline-none'

/** High-level training formats only; no locations, schedules, prices, or conditions. */
export function TrainingServices() {
  const { t } = useTranslation('public')

  return (
    <section aria-labelledby="home-services-title" className="py-14 sm:py-20">
      <HomeSectionHeading
        eyebrow={t('home.services.eyebrow')}
        title={t('home.services.title')}
        titleId="home-services-title"
        description={t('home.services.description')}
      />

      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {serviceItems.map((item, index) => (
          <article
            key={item.key}
            className={`min-w-0 rounded-card border p-6 ${
              index === 0
                ? 'border-brand-border-strong bg-brand-background-elevated'
                : 'border-brand-border-subtle bg-brand-background-secondary'
            }`}
          >
            <span aria-hidden="true" className="text-overline font-bold text-brand-primary">
              {String(index + 1).padStart(2, '0')}
            </span>
            <h3 className="mt-6 text-h4 text-brand-text">{t(item.titleKey)}</h3>
            <p className="mt-3 text-body-small text-brand-text-secondary">
              {t(item.descriptionKey)}
            </p>
            <span aria-hidden="true" className="mt-6 block h-px w-10 bg-brand-primary" />
          </article>
        ))}
      </div>

      <div className="mt-8">
        <Link to={routePaths.public.services} className={servicesLinkClass}>
          {t('home.services.cta')}
        </Link>
      </div>
    </section>
  )
}
