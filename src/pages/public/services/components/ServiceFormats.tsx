import { Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { WhatsAppLink } from '@/components/common/public/WhatsAppLink'
import { PageSectionHeading } from '@/components/common/public/PageSectionHeading'
import { ContentIcon } from '@/components/common/public/ContentIcon'
import {
  serviceFormats,
  servicesSectionIds,
  servicesWhatsAppActions,
} from '../servicesContent'

/** Section 04: online and in-person coaching formats with equal weight. */
export function ServiceFormats() {
  const { t } = useTranslation('pages')

  return (
    <section aria-labelledby={servicesSectionIds.formatsTitle} className="py-14 sm:py-20">
      <PageSectionHeading
        eyebrow={t('services.formats.eyebrow')}
        title={t('services.formats.title')}
        titleId={servicesSectionIds.formatsTitle}
        description={t('services.formats.description')}
      />

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        {serviceFormats.map((format) => {
          const action = servicesWhatsAppActions[format.whatsappKey]

          return (
            <article
              key={format.id}
              className="flex min-w-0 flex-col rounded-card border border-brand-border-subtle bg-brand-background-secondary p-6 sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md border border-brand-border bg-brand-background-elevated text-brand-primary">
                  <ContentIcon name={format.icon} />
                </span>
                <h3 className="min-w-0 break-words text-h3 text-brand-text">
                  {t(format.titleKey)}
                </h3>
              </div>

              <p className="mt-4 text-body-small text-brand-text-secondary">
                {t(format.descriptionKey)}
              </p>

              <ul className="mt-6 space-y-3 border-t border-brand-border-subtle pt-5">
                {format.pointKeys.map((pointKey) => (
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
