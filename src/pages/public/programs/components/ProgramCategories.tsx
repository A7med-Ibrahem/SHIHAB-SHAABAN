import { ArrowDown } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { MediaFrame } from '@/components/common/public/MediaFrame'
import { PageSectionHeading } from '@/components/common/public/PageSectionHeading'
import { ContentIcon } from '@/components/common/public/ContentIcon'
import {
  programCategories,
  programDetailId,
  programsSectionIds,
} from '../programsContent'

/** Section 02: the four configurable program categories. */
export function ProgramCategories() {
  const { t } = useTranslation('pages')

  return (
    <section aria-labelledby={programsSectionIds.categoriesTitle} className="py-14 sm:py-20">
      <PageSectionHeading
        eyebrow={t('programs.categories.eyebrow')}
        title={t('programs.categories.title')}
        titleId={programsSectionIds.categoriesTitle}
        description={t('programs.categories.description')}
      />

      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {programCategories.map((program) => (
          <article
            key={program.id}
            className="flex min-w-0 flex-col rounded-card border border-brand-border-subtle bg-brand-background-secondary p-3 transition-colors duration-150 motion-reduce:transition-none hover:border-brand-border-strong"
          >
            <MediaFrame asset={program.image} />

            <div className="flex flex-1 flex-col p-4 pt-6 sm:p-5">
              <div className="flex items-center gap-3">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md border border-brand-border bg-brand-background-elevated text-brand-primary">
                  <ContentIcon name={program.icon} />
                </span>
                <h3 className="min-w-0 break-words text-h4 text-brand-text">
                  {t(program.titleKey)}
                </h3>
              </div>

              <p className="mt-4 text-body-small text-brand-text-secondary">
                {t(program.summaryKey)}
              </p>

              <a
                href={`#${programDetailId(program.id)}`}
                aria-label={`${t(program.titleKey)} — ${t('programs.categories.detailsCta')}`}
                className="mt-auto inline-flex min-h-10 items-center gap-2 self-start pt-6 text-label font-semibold text-brand-text-secondary transition-colors duration-150 motion-reduce:transition-none hover:text-brand-text focus-visible:shadow-focus focus-visible:outline-none"
              >
                {t('programs.categories.detailsCta')}
                <ArrowDown aria-hidden="true" className="size-4 shrink-0" />
              </a>
            </div>
          </article>
        ))}
      </div>

      <p className="mt-6 max-w-3xl text-caption text-brand-text-muted">
        {t('programs.categories.note')}
      </p>
    </section>
  )
}
