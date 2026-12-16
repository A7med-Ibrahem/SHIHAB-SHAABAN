import { ArrowDown } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { WhatsAppLink } from '@/components/common/public/WhatsAppLink'
import { PageHero } from '@/components/common/public/PageHero'
import { MediaFrame } from '@/components/common/public/MediaFrame'
import { programsImages } from '@/config/imageAssets'
import { programsSectionIds, programsWhatsAppActions } from '../programsContent'

const secondaryLinkClass =
  'inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-brand-border-strong px-5 text-label font-semibold text-brand-text transition-colors duration-150 motion-reduce:transition-none hover:border-brand-border hover:bg-brand-surface-muted focus-visible:shadow-focus focus-visible:outline-none sm:w-auto'

/** Section 01: programs introduction and primary conversion action. */
export function ProgramsHero() {
  const { t } = useTranslation('pages')
  const whatsapp = programsWhatsAppActions.hero

  return (
    <PageHero
      headingId={programsSectionIds.heroTitle}
      eyebrow={t('programs.hero.eyebrow')}
      titleFirst={t('programs.hero.titleFirst')}
      titleSecond={t('programs.hero.titleSecond')}
      description={t('programs.hero.description')}
      availability={t('programs.hero.availability')}
      note={t('programs.hero.note')}
      primary={
        <WhatsAppLink
          label={t(whatsapp.labelKey)}
          message={t(whatsapp.messageKey)}
          className="min-h-11 w-full px-5 sm:w-auto"
        />
      }
      secondary={
        <a href={`#${programsSectionIds.categoriesTitle}`} className={secondaryLinkClass}>
          {t('programs.hero.secondaryCta')}
          <ArrowDown aria-hidden="true" className="size-4 shrink-0" />
        </a>
      }
      media={<MediaFrame asset={programsImages.hero} priority />}
    />
  )
}
