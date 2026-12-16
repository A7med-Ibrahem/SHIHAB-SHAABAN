import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { PageCTA } from '@/components/common/public/PageCTA'
import { routePaths } from '@/routes/routePaths'
import {
  transformationsSectionIds,
  transformationsWhatsAppActions,
} from '../transformationsContent'

const secondaryLinkClass =
  'inline-flex min-h-10 items-center rounded-sm text-label font-semibold text-brand-text-secondary transition-colors duration-150 motion-reduce:transition-none hover:text-brand-text focus-visible:shadow-focus focus-visible:outline-none'

/** Section 04: final conversion with a testimonials link. */
export function TransformationsCTA() {
  const { t } = useTranslation('pages')
  const whatsapp = transformationsWhatsAppActions.final

  return (
    <PageCTA
      headingId={transformationsSectionIds.ctaTitle}
      eyebrow={t('transformations.cta.eyebrow')}
      title={t('transformations.cta.title')}
      description={t('transformations.cta.description')}
      note={t('transformations.cta.note')}
      whatsappLabel={t(whatsapp.labelKey)}
      whatsappMessage={t(whatsapp.messageKey)}
      secondary={
        <Link to={routePaths.public.testimonials} className={secondaryLinkClass}>
          {t('transformations.cta.secondary')}
        </Link>
      }
    />
  )
}
