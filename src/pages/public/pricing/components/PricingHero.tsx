import { ArrowDown, Wallet } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { WhatsAppLink } from '@/components/common/public/WhatsAppLink'
import { PageHero } from '@/components/common/public/PageHero'
import { pricingSectionIds, pricingWhatsAppActions } from '../pricingContent'

const secondaryLinkClass =
  'inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-brand-border-strong px-5 text-label font-semibold text-brand-text transition-colors duration-150 motion-reduce:transition-none hover:border-brand-border hover:bg-brand-surface-muted focus-visible:shadow-focus focus-visible:outline-none sm:w-auto'

/** Section 01: pricing introduction. Prices stay absent until the coach supplies them. */
export function PricingHero() {
  const { t } = useTranslation('pages')
  const whatsapp = pricingWhatsAppActions.hero

  return (
    <PageHero
      headingId={pricingSectionIds.heroTitle}
      eyebrow={t('pricing.hero.eyebrow')}
      titleFirst={t('pricing.hero.titleFirst')}
      titleSecond={t('pricing.hero.titleSecond')}
      description={t('pricing.hero.description')}
      availability={t('pricing.hero.availability')}
      note={t('pricing.hero.note')}
      primary={
        <WhatsAppLink
          label={t(whatsapp.labelKey)}
          message={t(whatsapp.messageKey)}
          className="min-h-11 w-full px-5 sm:w-auto"
        />
      }
      secondary={
        <a href={`#${pricingSectionIds.packagesTitle}`} className={secondaryLinkClass}>
          {t('pricing.hero.secondaryCta')}
          <ArrowDown aria-hidden="true" className="size-4 shrink-0" />
        </a>
      }
      media={
        <div className="rounded-card border border-brand-border-subtle bg-brand-background-elevated p-6 sm:p-8">
          <Wallet aria-hidden="true" className="size-8 text-brand-primary" />
          <p className="mt-5 text-overline font-bold uppercase tracking-[0.14em] text-brand-text-muted">
            {t('pricing.hero.currencyLabel')}
          </p>
          <p className="mt-2 text-h3 text-brand-text">{t('pricing.hero.currencyValue')}</p>
          <p className="mt-4 text-body-small text-brand-text-secondary">
            {t('pricing.hero.currencyNote')}
          </p>
        </div>
      }
    />
  )
}
