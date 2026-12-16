import { Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui'
import { WhatsAppLink } from '@/components/common/public/WhatsAppLink'
import { PageSectionHeading } from '@/components/common/public/PageSectionHeading'
import { ContentIcon } from '@/components/common/public/ContentIcon'
import { useFormatting } from '@/hooks/useFormatting'
import { pricingPackages, pricingSectionIds, pricingWhatsAppActions } from '../pricingContent'

/**
 * Section 02: configurable coaching packages.
 *
 * A package renders a price only when `priceEgp` holds a verified number.
 * Until then it shows the contact-for-pricing treatment and routes to WhatsApp.
 */
export function PricingPackages() {
  const { t } = useTranslation('pages')
  const { formatCurrency } = useFormatting()

  return (
    <section aria-labelledby={pricingSectionIds.packagesTitle} className="py-14 sm:py-20">
      <PageSectionHeading
        eyebrow={t('pricing.packages.eyebrow')}
        title={t('pricing.packages.title')}
        titleId={pricingSectionIds.packagesTitle}
        description={t('pricing.packages.description')}
      />

      <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {pricingPackages.map((pkg) => {
          const action = pricingWhatsAppActions[pkg.whatsappKey]

          return (
            <article
              key={pkg.id}
              className={`flex min-w-0 flex-col rounded-card border bg-brand-background-secondary p-6 ${
                pkg.featured ? 'border-brand-primary' : 'border-brand-border-subtle'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md border border-brand-border bg-brand-background-elevated text-brand-primary">
                  <ContentIcon name={pkg.icon} />
                </span>
                {pkg.featured && (
                  <Badge variant="brand">{t('pricing.packages.featuredLabel')}</Badge>
                )}
              </div>

              <h3 className="mt-5 break-words text-h4 text-brand-text">{t(pkg.nameKey)}</h3>
              <p className="mt-2 text-body-small text-brand-text-secondary">
                {t(pkg.taglineKey)}
              </p>

              <div className="mt-6 border-y border-brand-border-subtle py-5">
                {pkg.priceEgp !== null ? (
                  <p className="text-h4 text-brand-text">{formatCurrency(pkg.priceEgp)}</p>
                ) : (
                  <p className="text-h4 text-brand-text">
                    {t('pricing.packages.contactForPricing')}
                  </p>
                )}
                <p className="mt-2 text-caption text-brand-text-muted">
                  {t('pricing.packages.priceNote')}
                </p>
              </div>

              <ul className="mt-5 space-y-3">
                {pkg.featureKeys.map((featureKey) => (
                  <li
                    key={featureKey}
                    className="flex items-start gap-2.5 text-body-small text-brand-text-secondary"
                  >
                    <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-primary" />
                    <span className="min-w-0">{t(featureKey)}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-7">
                <WhatsAppLink
                  label={t(action.labelKey)}
                  message={t(action.messageKey)}
                  className="w-full"
                />
              </div>
            </article>
          )
        })}
      </div>

      <p className="mt-6 max-w-3xl text-caption text-brand-text-muted">
        {t('pricing.packages.note')}
      </p>
    </section>
  )
}
