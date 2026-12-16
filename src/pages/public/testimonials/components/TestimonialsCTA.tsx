import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { PageCTA } from '@/components/common/public/PageCTA'
import { routePaths } from '@/routes/routePaths'
import { testimonialsSectionIds, testimonialsWhatsAppActions } from '../testimonialsContent'

const secondaryLinkClass =
  'inline-flex min-h-10 items-center rounded-sm text-label font-semibold text-brand-text-secondary transition-colors duration-150 motion-reduce:transition-none hover:text-brand-text focus-visible:shadow-focus focus-visible:outline-none'

/** Section 04: final conversion with a services link. */
export function TestimonialsCTA() {
  const { t } = useTranslation('pages')
  const whatsapp = testimonialsWhatsAppActions.final

  return (
    <PageCTA
      headingId={testimonialsSectionIds.ctaTitle}
      eyebrow={t('testimonials.cta.eyebrow')}
      title={t('testimonials.cta.title')}
      description={t('testimonials.cta.description')}
      note={t('testimonials.cta.note')}
      whatsappLabel={t(whatsapp.labelKey)}
      whatsappMessage={t(whatsapp.messageKey)}
      secondary={
        <Link to={routePaths.public.services} className={secondaryLinkClass}>
          {t('testimonials.cta.secondary')}
        </Link>
      }
    />
  )
}
