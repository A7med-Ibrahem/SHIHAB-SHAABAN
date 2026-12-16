import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { WhatsAppLink } from '@/components/common/public/WhatsAppLink'
import { PageHero } from '@/components/common/public/PageHero'
import { routePaths } from '@/routes/routePaths'
import {
  transformationsSectionIds,
  transformationsWhatsAppActions,
} from '../transformationsContent'

const secondaryLinkClass =
  'inline-flex min-h-11 w-full items-center justify-center rounded-md border border-brand-border-strong px-5 text-label font-semibold text-brand-text transition-colors duration-150 motion-reduce:transition-none hover:border-brand-border hover:bg-brand-surface-muted focus-visible:shadow-focus focus-visible:outline-none sm:w-auto'

/** Section 01: transformations introduction without any fabricated result. */
export function TransformationsHero() {
  const { t } = useTranslation('pages')
  const whatsapp = transformationsWhatsAppActions.hero

  return (
    <PageHero
      headingId={transformationsSectionIds.heroTitle}
      eyebrow={t('transformations.hero.eyebrow')}
      titleFirst={t('transformations.hero.titleFirst')}
      titleSecond={t('transformations.hero.titleSecond')}
      description={t('transformations.hero.description')}
      availability={t('transformations.hero.availability')}
      note={t('transformations.hero.note')}
      primary={
        <WhatsAppLink
          label={t(whatsapp.labelKey)}
          message={t(whatsapp.messageKey)}
          className="min-h-11 w-full px-5 sm:w-auto"
        />
      }
      secondary={
        <Link to={routePaths.public.testimonials} className={secondaryLinkClass}>
          {t('transformations.hero.secondaryCta')}
        </Link>
      }
    />
  )
}
