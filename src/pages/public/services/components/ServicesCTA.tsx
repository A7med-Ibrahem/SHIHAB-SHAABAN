import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { PageCTA } from '@/components/common/public/PageCTA'
import { routePaths } from '@/routes/routePaths'
import { servicesSectionIds, servicesWhatsAppActions } from '../servicesContent'

const secondaryLinkClass =
  'inline-flex min-h-10 items-center rounded-sm text-label font-semibold text-brand-text-secondary transition-colors duration-150 motion-reduce:transition-none hover:text-brand-text focus-visible:shadow-focus focus-visible:outline-none'

/** Section 06: final WhatsApp conversion with a programs link. */
export function ServicesCTA() {
  const { t } = useTranslation('pages')
  const whatsapp = servicesWhatsAppActions.final

  return (
    <PageCTA
      headingId={servicesSectionIds.ctaTitle}
      eyebrow={t('services.cta.eyebrow')}
      title={t('services.cta.title')}
      description={t('services.cta.description')}
      note={t('services.cta.note')}
      whatsappLabel={t(whatsapp.labelKey)}
      whatsappMessage={t(whatsapp.messageKey)}
      secondary={
        <Link to={routePaths.public.programs} className={secondaryLinkClass}>
          {t('services.cta.secondary')}
        </Link>
      }
    />
  )
}
