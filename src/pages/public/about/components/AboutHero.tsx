import { ArrowDown } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { WhatsAppLink } from '@/components/common/public/WhatsAppLink'
import { AboutImagePlaceholder } from '../AboutImagePlaceholder'
import { aboutSectionIds, aboutWhatsAppActions, imageReservations } from '../aboutContent'

const secondaryLinkClass =
  'inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-brand-border-strong px-5 text-label font-semibold text-brand-text transition-colors duration-150 motion-reduce:transition-none hover:border-brand-border hover:bg-brand-surface-muted focus-visible:shadow-focus focus-visible:outline-none sm:w-auto'

/** Section 01: editorial introduction and the primary conversion action. */
export function AboutHero() {
  const { t, i18n } = useTranslation('public')
  const isRtl = i18n.dir() === 'rtl'
  const whatsapp = aboutWhatsAppActions.hero

  return (
    <section
      aria-labelledby={aboutSectionIds.heroTitle}
      className="relative overflow-hidden rounded-card border border-brand-border-subtle bg-brand-background-secondary"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -end-24 -top-24 size-80 rounded-full bg-brand-primary-subtle blur-3xl" />
        <div className="absolute bottom-0 end-0 h-px w-1/2 bg-brand-border-subtle" />
      </div>

      <div className="relative grid gap-10 p-6 sm:p-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-14 lg:p-12">
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-10 shrink-0 bg-brand-primary" />
            <p
              className={`text-overline font-bold uppercase text-brand-primary ${
                isRtl ? 'tracking-normal' : 'tracking-[0.16em]'
              }`}
            >
              {t('about.hero.eyebrow')}
            </p>
          </div>

          <h1
            id={aboutSectionIds.heroTitle}
            aria-label={`${t('about.hero.titleFirst')} ${t('about.hero.titleSecond')} ${t('about.hero.titleThird')}`}
            className="mt-5 break-words text-h2 font-extrabold text-brand-text sm:text-h1 xl:text-display"
          >
            <span className="block">{t('about.hero.titleFirst')}</span>
            <span className="mt-1 block text-brand-text-secondary">
              {t('about.hero.titleSecond')}
            </span>
            <span className="mt-1 block text-brand-primary">{t('about.hero.titleThird')}</span>
          </h1>

          <p className="mt-6 max-w-2xl text-body-large text-brand-text-secondary">
            {t('about.hero.description')}
          </p>

          <div className="mt-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-border bg-brand-surface px-3 py-1 text-caption font-semibold text-brand-text-secondary">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-brand-primary" />
              {t('about.hero.availability')}
            </span>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <WhatsAppLink
              label={t(whatsapp.labelKey)}
              message={t(whatsapp.messageKey)}
              className="min-h-11 w-full px-5 sm:w-auto"
            />
            <a href={`#${aboutSectionIds.story}`} className={secondaryLinkClass}>
              {t('about.hero.secondaryCta')}
              <ArrowDown aria-hidden="true" className="size-4 shrink-0" />
            </a>
          </div>
        </div>

        <AboutImagePlaceholder reservation={imageReservations.hero} />
      </div>
    </section>
  )
}
