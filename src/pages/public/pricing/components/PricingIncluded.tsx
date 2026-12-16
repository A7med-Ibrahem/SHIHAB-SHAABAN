import { useTranslation } from 'react-i18next'
import { PageSectionHeading } from '@/components/common/public/PageSectionHeading'
import { pricingIncludedItems, pricingSectionIds } from '../pricingContent'

/** Section 04: what every coaching relationship includes. */
export function PricingIncluded() {
  const { t } = useTranslation('pages')

  return (
    <section aria-labelledby={pricingSectionIds.includedTitle} className="py-14 sm:py-20">
      <PageSectionHeading
        eyebrow={t('pricing.included.eyebrow')}
        title={t('pricing.included.title')}
        titleId={pricingSectionIds.includedTitle}
        description={t('pricing.included.description')}
      />

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {pricingIncludedItems.map((item, index) => (
          <article
            key={item.id}
            className="min-w-0 rounded-card border border-brand-border-subtle bg-brand-background-secondary p-6"
          >
            <span aria-hidden="true" className="text-overline font-bold text-brand-primary">
              {String(index + 1).padStart(2, '0')}
            </span>
            <h3 className="mt-5 text-h4 text-brand-text">{t(item.titleKey)}</h3>
            <p className="mt-3 text-body-small text-brand-text-secondary">
              {t(item.descriptionKey)}
            </p>
          </article>
        ))}
      </div>
    </section>
  )
}
