import { Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { WhatsAppLink } from '@/components/common/public/WhatsAppLink'
import { PageSectionHeading } from '@/components/common/public/PageSectionHeading'
import { ContentIcon } from '@/components/common/public/ContentIcon'
import { pricingOptions, pricingSectionIds, pricingWhatsAppActions } from '../pricingContent'

const optionActions = {
  online: pricingWhatsAppActions.onlineOption,
  offline: pricingWhatsAppActions.offlineOption,
} as const

/** Section 05: online and offline coaching options. */
export function PricingOptions() {
  const { t } = useTranslation('pages')

  return (
    <section aria-labelledby={pricingSectionIds.optionsTitle} className="py-14 sm:py-20">
      <PageSectionHeading
        eyebrow={t('pricing.options.eyebrow')}
        title={t('pricing.options.title')}
        titleId={pricingSectionIds.optionsTitle}
        description={t('pricing.options.description')}
      />

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        {pricingOptions.map((option) => {
          const action = optionActions[option.id]

          return (
            <article
              key={option.id}
              className="flex min-w-0 flex-col rounded-card border border-brand-border-subtle bg-brand-background-secondary p-6 sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md border border-brand-border bg-brand-background-elevated text-brand-primary">
                  <ContentIcon name={option.icon} />
                </span>
                <h3 className="min-w-0 break-words text-h3 text-brand-text">
                  {t(option.titleKey)}
                </h3>
              </div>

              <p className="mt-4 text-body-small text-brand-text-secondary">
                {t(option.descriptionKey)}
              </p>

              <ul className="mt-6 space-y-3 border-t border-brand-border-subtle pt-5">
                {option.pointKeys.map((pointKey) => (
                  <li
                    key={pointKey}
                    className="flex items-start gap-3 text-body-small text-brand-text-secondary"
                  >
                    <Check
                      aria-hidden="true"
                      className="mt-0.5 size-4 shrink-0 text-brand-primary"
                    />
                    <span className="min-w-0">{t(pointKey)}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-8">
                <WhatsAppLink
                  label={t(action.labelKey)}
                  message={t(action.messageKey)}
                  className="w-full sm:w-auto"
                />
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
