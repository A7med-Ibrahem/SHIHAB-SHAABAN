import { Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { WhatsAppLink } from '@/components/common/public/WhatsAppLink'
import { MediaFrame } from '@/components/common/public/MediaFrame'
import { PageSectionHeading } from '@/components/common/public/PageSectionHeading'
import { ContentIcon } from '@/components/common/public/ContentIcon'
import {
  serviceOfferings,
  servicesSectionIds,
  servicesWhatsAppActions,
} from '../servicesContent'

/** Section 02: the four coaching services, each with a reserved photograph slot. */
export function ServiceOfferings() {
  const { t } = useTranslation('pages')

  return (
    <section aria-labelledby={servicesSectionIds.offeringsTitle}>
      <PageSectionHeading
        eyebrow={t('services.offerings.eyebrow')}
        title={t('services.offerings.title')}
        titleId={servicesSectionIds.offeringsTitle}
        description={t('services.offerings.description')}
      />

      <div className="mt-10 space-y-6">
        {serviceOfferings.map((offering, index) => {
          const action = servicesWhatsAppActions[offering.whatsappKey]

          return (
            <article
              key={offering.id}
              className="rounded-card border border-brand-border-subtle bg-brand-background-secondary p-3 transition-colors duration-150 motion-reduce:transition-none hover:border-brand-border-strong"
            >
              <div className="grid gap-6 lg:grid-cols-2 lg:items-center">
                <MediaFrame
                  asset={offering.image}
                  className={index % 2 === 1 ? 'lg:order-2' : ''}
                />

                <div className="min-w-0 p-3 sm:p-5">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md border border-brand-border bg-brand-background-elevated text-brand-primary">
                      <ContentIcon name={offering.icon} />
                    </span>
                    <span className="text-overline font-bold tracking-[0.14em] text-brand-text-muted">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>

                  <h3 className="mt-4 break-words text-h3 text-brand-text">
                    {t(offering.titleKey)}
                  </h3>
                  <p className="mt-3 text-body-small text-brand-text-secondary">
                    {t(offering.descriptionKey)}
                  </p>

                  <ul className="mt-6 space-y-3 border-t border-brand-border-subtle pt-5">
                    {offering.pointKeys.map((pointKey) => (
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

                  <div className="mt-7">
                    <WhatsAppLink
                      label={t(action.labelKey)}
                      message={t(action.messageKey)}
                      className="w-full sm:w-auto"
                    />
                  </div>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
