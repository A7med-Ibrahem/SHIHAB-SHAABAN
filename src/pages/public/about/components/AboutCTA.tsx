import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { WhatsAppLink } from '@/components/common/public/WhatsAppLink'
import { routePaths } from '@/routes/routePaths'
import { AboutSectionHeading } from '../AboutSectionHeading'
import { aboutSectionIds, aboutWhatsAppActions } from '../aboutContent'

const secondaryLinkClass =
  'inline-flex min-h-10 items-center rounded-sm text-label font-semibold text-brand-text-secondary transition-colors duration-150 motion-reduce:transition-none hover:text-brand-text focus-visible:shadow-focus focus-visible:outline-none'

/** Section 08: final WhatsApp conversion with an optional services link. */
export function AboutCTA() {
  const { t } = useTranslation('public')
  const whatsapp = aboutWhatsAppActions.final

  return (
    <section
      aria-labelledby={aboutSectionIds.ctaTitle}
      className="relative overflow-hidden rounded-card border border-brand-border-strong bg-brand-background-elevated px-6 py-12 sm:px-10 sm:py-16 lg:px-14"
    >
      <div aria-hidden="true" className="absolute inset-y-0 start-0 w-1 bg-brand-primary" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -end-20 -top-20 size-72 rounded-full bg-brand-primary-subtle blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 end-10 size-64 rounded-full border border-brand-border-subtle opacity-60"
      />

      <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-center lg:gap-14">
        <AboutSectionHeading
          eyebrow={t('about.cta.eyebrow')}
          title={t('about.cta.title')}
          titleId={aboutSectionIds.ctaTitle}
          description={t('about.cta.description')}
        />

        <div className="flex flex-col items-start gap-4">
          <WhatsAppLink
            label={t(whatsapp.labelKey)}
            message={t(whatsapp.messageKey)}
            className="min-h-12 w-full px-6 text-body-small sm:w-auto"
          />
          <p className="text-caption text-brand-text-muted">{t('about.cta.note')}</p>
          <Link to={routePaths.public.services} className={secondaryLinkClass}>
            {t('about.cta.secondary')}
          </Link>
        </div>
      </div>
    </section>
  )
}
