import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/ui'
import { routePaths } from '@/routes/routePaths'
import { HomeSectionHeading } from './HomeSectionHeading'

const testimonialsLinkClass =
  'inline-flex min-h-10 items-center justify-center rounded-md border border-brand-border-strong px-4 text-label font-semibold text-brand-text transition-colors duration-150 motion-reduce:transition-none hover:border-brand-border hover:bg-brand-surface-muted focus-visible:shadow-focus focus-visible:outline-none'

/** Empty by design until verified, permitted client feedback exists. */
export function TestimonialsPreview() {
  const { t } = useTranslation('public')

  return (
    <section
      aria-labelledby="home-testimonials-title"
      className="border-y border-brand-border-subtle bg-brand-background-secondary py-14 sm:py-20"
    >
      <HomeSectionHeading
        align="center"
        eyebrow={t('home.testimonials.eyebrow')}
        title={t('home.testimonials.title')}
        titleId="home-testimonials-title"
        description={t('home.testimonials.description')}
      />

      <EmptyState
        className="mx-auto mt-10 max-w-2xl"
        title={t('home.testimonials.emptyTitle')}
        description={t('home.testimonials.emptyDescription')}
        action={
          <Link to={routePaths.public.testimonials} className={testimonialsLinkClass}>
            {t('home.testimonials.cta')}
          </Link>
        }
      />
    </section>
  )
}
