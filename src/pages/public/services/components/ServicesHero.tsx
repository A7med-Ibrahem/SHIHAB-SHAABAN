import { ArrowDown } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { WhatsAppLink } from '@/components/common/public/WhatsAppLink'
import { PageHero } from '@/components/common/public/PageHero'
import { MediaFrame } from '@/components/common/public/MediaFrame'
import { servicesImages } from '@/config/imageAssets'
import { servicesSectionIds, servicesWhatsAppActions } from '../servicesContent'

const secondaryLinkClass =
  'inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-brand-border-strong px-5 text-label font-semibold text-brand-text transition-colors duration-150 motion-reduce:transition-none hover:border-brand-border hover:bg-brand-surface-muted focus-visible:shadow-focus focus-visible:outline-none sm:w-auto'

/** Section 01: services introduction and primary conversion action. */
export function ServicesHero() {
  const { t } = useTranslation('pages')
  const whatsapp = servicesWhatsAppActions.hero

  return (
    <PageHero
      headingId={servicesSectionIds.heroTitle}
      eyebrow={t('services.hero.eyebrow')}
      titleFirst={t('services.hero.titleFirst')}
      titleSecond={t('services.hero.titleSecond')}
      description={t('services.hero.description')}
      availability={t('services.hero.availability')}
      primary={
        <WhatsAppLink
          label={t(whatsapp.labelKey)}
          message={t(whatsapp.messageKey)}
          className="min-h-11 w-full px-5 sm:w-auto"
        />
      }
      secondary={
        <a href={`#${servicesSectionIds.offeringsTitle}`} className={secondaryLinkClass}>
          {t('services.hero.secondaryCta')}
          <ArrowDown aria-hidden="true" className="size-4 shrink-0" />
        </a>
      }
      media={<MediaFrame asset={servicesImages.hero} priority />}
    />
  )
}
