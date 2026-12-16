import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { PageCTA } from '@/components/common/public/PageCTA'
import { routePaths } from '@/routes/routePaths'
import { programsSectionIds, programsWhatsAppActions } from '../programsContent'

const secondaryLinkClass =
  'inline-flex min-h-10 items-center rounded-sm text-label font-semibold text-brand-text-secondary transition-colors duration-150 motion-reduce:transition-none hover:text-brand-text focus-visible:shadow-focus focus-visible:outline-none'

/** Section 06: final WhatsApp conversion with a pricing link. */
export function ProgramsCTA() {
  const { t } = useTranslation('pages')
  const whatsapp = programsWhatsAppActions.final

  return (
    <PageCTA
      headingId={programsSectionIds.ctaTitle}
      eyebrow={t('programs.cta.eyebrow')}
      title={t('programs.cta.title')}
      description={t('programs.cta.description')}
      note={t('programs.cta.note')}
      whatsappLabel={t(whatsapp.labelKey)}
      whatsappMessage={t(whatsapp.messageKey)}
      secondary={
        <Link to={routePaths.public.pricing} className={secondaryLinkClass}>
          {t('programs.cta.secondary')}
        </Link>
      }
    />
  )
}
