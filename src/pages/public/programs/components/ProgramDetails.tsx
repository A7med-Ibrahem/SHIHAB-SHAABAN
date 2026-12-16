import { Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { WhatsAppLink } from '@/components/common/public/WhatsAppLink'
import { MediaFrame } from '@/components/common/public/MediaFrame'
import { PageSectionHeading } from '@/components/common/public/PageSectionHeading'
import { ContentIcon } from '@/components/common/public/ContentIcon'
import {
  programCategories,
  programDetailId,
  programsSectionIds,
  programsWhatsAppActions,
} from '../programsContent'

/** Section 03: per-program detail, focus areas, and audience. */
export function ProgramDetails() {
  const { t } = useTranslation('pages')
  const action = programsWhatsAppActions.program

  return (
    <section aria-labelledby={programsSectionIds.detailsTitle} className="py-14 sm:py-20">
      <PageSectionHeading
        eyebrow={t('programs.details.eyebrow')}
        title={t('programs.details.title')}
        titleId={programsSectionIds.detailsTitle}
        description={t('programs.details.description')}
      />

      <div className="mt-10 space-y-6">
        {programCategories.map((program, index) => (
          <article
            key={program.id}
            id={programDetailId(program.id)}
            className="scroll-mt-24 rounded-card border border-brand-border-subtle bg-brand-background-secondary p-3"
          >
            <div className="grid gap-6 lg:grid-cols-2 lg:items-center">
              <MediaFrame
                asset={program.image}
                className={index % 2 === 1 ? 'lg:order-2' : ''}
              />

              <div className="min-w-0 p-3 sm:p-5">
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md border border-brand-border bg-brand-background-elevated text-brand-primary">
                    <ContentIcon name={program.icon} />
                  </span>
                  <h3 className="min-w-0 break-words text-h3 text-brand-text">
                    {t(program.titleKey)}
                  </h3>
                </div>

                <p className="mt-4 text-body-small text-brand-text-secondary">
                  {t(program.detailDescriptionKey)}
                </p>

                <ul className="mt-6 grid gap-3 border-t border-brand-border-subtle pt-5 sm:grid-cols-2">
                  {program.focusKeys.map((focusKey) => (
                    <li
                      key={focusKey}
                      className="flex items-start gap-3 text-body-small text-brand-text-secondary"
                    >
                      <Check
                        aria-hidden="true"
                        className="mt-0.5 size-4 shrink-0 text-brand-primary"
                      />
                      <span className="min-w-0">{t(focusKey)}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 rounded-md border border-brand-border-subtle bg-brand-background-elevated p-4">
                  <p className="text-overline font-bold uppercase tracking-[0.14em] text-brand-text-muted">
                    {t('programs.details.audienceLabel')}
                  </p>
                  <p className="mt-2 text-body-small text-brand-text-secondary">
                    {t(program.audienceKey)}
                  </p>
                </div>

                <div className="mt-6">
                  <WhatsAppLink
                    label={t(action.labelKey)}
                    message={t(action.messageKey)}
                    className="w-full sm:w-auto"
                  />
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
