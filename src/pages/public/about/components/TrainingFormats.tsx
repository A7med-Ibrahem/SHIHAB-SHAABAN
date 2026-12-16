import { Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { WhatsAppLink } from '@/components/common/public/WhatsAppLink'
import { AboutIcon } from '../AboutIcon'
import { AboutImagePlaceholder } from '../AboutImagePlaceholder'
import { AboutSectionHeading } from '../AboutSectionHeading'
import {
  aboutSectionIds,
  aboutWhatsAppActions,
  trainingFormats,
} from '../aboutContent'

/** Section 05: online and offline coaching with equal editorial weight. */
export function TrainingFormats() {
  const { t } = useTranslation('public')

  return (
    <section aria-labelledby={aboutSectionIds.formatsTitle} className="py-14 sm:py-20">
      <AboutSectionHeading
        eyebrow={t('about.formats.eyebrow')}
        title={t('about.formats.title')}
        titleId={aboutSectionIds.formatsTitle}
        description={t('about.formats.description')}
      />

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        {trainingFormats.map((format) => {
          const action = aboutWhatsAppActions[format.whatsappActionId]

          return (
            <article
              key={format.id}
              className="flex min-w-0 flex-col rounded-card border border-brand-border-subtle bg-brand-background-secondary p-3 transition-colors duration-150 motion-reduce:transition-none hover:border-brand-border-strong"
            >
              <AboutImagePlaceholder reservation={format.image} />

              <div className="flex flex-1 flex-col p-4 pt-6 sm:p-5 sm:pt-7">
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md border border-brand-border bg-brand-background-elevated text-brand-primary">
                    <AboutIcon name={format.icon} />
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
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
