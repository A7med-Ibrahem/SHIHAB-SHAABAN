import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { PageCTA } from '@/components/common/public/PageCTA'
import { routePaths } from '@/routes/routePaths'
import { pricingSectionIds, pricingWhatsAppActions } from '../pricingContent'

const secondaryLinkClass =
  'inline-flex min-h-10 items-center rounded-sm text-label font-semibold text-brand-text-secondary transition-colors duration-150 motion-reduce:transition-none hover:text-brand-text focus-visible:shadow-focus focus-visible:outline-none'

/** Section 07: final conversion with a programs link. */
export function PricingCTA() {
  const { t } = useTranslation('pages')
  const whatsapp = pricingWhatsAppActions.final

  return (
    <PageCTA
      headingId={pricingSectionIds.ctaTitle}
      eyebrow={t('pricing.cta.eyebrow')}
      title={t('pricing.cta.title')}
      description={t('pricing.cta.description')}
      note={t('pricing.cta.note')}
      whatsappLabel={t(whatsapp.labelKey)}
      whatsappMessage={t(whatsapp.messageKey)}
      secondary={
        <Link to={routePaths.public.programs} className={secondaryLinkClass}>
          {t('pricing.cta.secondary')}
        </Link>
      }
    />
  )
}
