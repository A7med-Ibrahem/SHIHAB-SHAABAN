import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { routePaths } from '@/routes/routePaths'
import { HomeSectionHeading } from './HomeSectionHeading'

const transformationsLinkClass =
  'inline-flex min-h-10 items-center justify-center self-start rounded-md border border-brand-border-strong px-4 text-label font-semibold text-brand-text transition-colors duration-150 motion-reduce:transition-none hover:border-brand-border hover:bg-brand-surface-muted focus-visible:shadow-focus focus-visible:outline-none'

/** Deliberately neutral preview: no client names, images, measurements, or results. */
export function TransformationsPreview() {
  const { t } = useTranslation('public')

  return (
    <section aria-labelledby="home-transformations-title" className="py-14 sm:py-20">
      <HomeSectionHeading
        eyebrow={t('home.transformations.eyebrow')}
        title={t('home.transformations.title')}
        titleId="home-transformations-title"
        description={t('home.transformations.description')}
      />

      <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-14">
        <div className="flex min-h-64 flex-col items-center justify-center rounded-card border border-dashed border-brand-border bg-brand-background-elevated p-8 text-center sm:min-h-72">
          <span
            aria-hidden="true"
            className="inline-flex size-14 items-center justify-center rounded-full border border-brand-border text-h4 text-brand-text-muted"
          >
            —
          </span>
          <h3 className="mt-5 text-h4 text-brand-text">
            {t('home.transformations.emptyTitle')}
          </h3>
          <p className="mt-2 max-w-md text-body-small text-brand-text-secondary">
            {t('home.transformations.emptyDescription')}
          </p>
        </div>

        <div className="flex flex-col justify-center gap-6">
          <p className="text-body-large text-brand-text-secondary">
            {t('home.transformations.description')}
          </p>
          <Link to={routePaths.public.transformations} className={transformationsLinkClass}>
            {t('home.transformations.cta')}
          </Link>
        </div>
      </div>
    </section>
  )
}
