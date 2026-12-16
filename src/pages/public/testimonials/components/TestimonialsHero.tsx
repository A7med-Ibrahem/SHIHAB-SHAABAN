import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { WhatsAppLink } from '@/components/common/public/WhatsAppLink'
import { PageHero } from '@/components/common/public/PageHero'
import { routePaths } from '@/routes/routePaths'
import { testimonialsSectionIds, testimonialsWhatsAppActions } from '../testimonialsContent'

const secondaryLinkClass =
  'inline-flex min-h-11 w-full items-center justify-center rounded-md border border-brand-border-strong px-5 text-label font-semibold text-brand-text transition-colors duration-150 motion-reduce:transition-none hover:border-brand-border hover:bg-brand-surface-muted focus-visible:shadow-focus focus-visible:outline-none sm:w-auto'

/** Section 01: testimonials introduction without any fabricated review. */
export function TestimonialsHero() {
  const { t } = useTranslation('pages')
  const whatsapp = testimonialsWhatsAppActions.hero

  return (
    <PageHero
      headingId={testimonialsSectionIds.heroTitle}
      eyebrow={t('testimonials.hero.eyebrow')}
      titleFirst={t('testimonials.hero.titleFirst')}
      titleSecond={t('testimonials.hero.titleSecond')}
      description={t('testimonials.hero.description')}
      availability={t('testimonials.hero.availability')}
      note={t('testimonials.hero.note')}
      primary={
        <WhatsAppLink
          label={t(whatsapp.labelKey)}
          message={t(whatsapp.messageKey)}
          className="min-h-11 w-full px-5 sm:w-auto"
        />
      }
      secondary={
        <Link to={routePaths.public.transformations} className={secondaryLinkClass}>
          {t('testimonials.hero.secondaryCta')}
        </Link>
      }
    />
  )
}
