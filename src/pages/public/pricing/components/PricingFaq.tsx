import { ChevronDown } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { PageSectionHeading } from '@/components/common/public/PageSectionHeading'
import { pricingFaqItems, pricingSectionIds } from '../pricingContent'

/**
 * Section 06: frequently asked questions.
 *
 * Uses native disclosure elements so keyboard interaction and screen-reader
 * semantics work without extra state or scripts.
 */
export function PricingFaq() {
  const { t } = useTranslation('pages')

  return (
    <section aria-labelledby={pricingSectionIds.faqTitle} className="py-14 sm:py-20">
      <PageSectionHeading
        eyebrow={t('pricing.faq.eyebrow')}
        title={t('pricing.faq.title')}
        titleId={pricingSectionIds.faqTitle}
        description={t('pricing.faq.description')}
      />

      <div className="mt-10 space-y-3">
        {pricingFaqItems.map((item) => (
          <details
            key={item.id}
            className="group rounded-card border border-brand-border-subtle bg-brand-background-secondary px-5 py-1 sm:px-6"
          >
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-4 text-label font-semibold text-brand-text [&::-webkit-details-marker]:hidden">
              <span className="min-w-0">{t(item.questionKey)}</span>
              <ChevronDown
                aria-hidden="true"
                className="size-5 shrink-0 text-brand-text-secondary transition-transform duration-150 motion-reduce:transition-none group-open:rotate-180"
              />
            </summary>
            <p className="pb-5 text-body-small text-brand-text-secondary">
              {t(item.answerKey)}
            </p>
          </details>
        ))}
      </div>
    </section>
  )
}
