import { BadgeCheck, Lock, ShieldCheck } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { PageSectionHeading } from '@/components/common/public/PageSectionHeading'
import { transformationsSectionIds } from '../transformationsContent'

const standards = [
  { id: 'consent', icon: ShieldCheck },
  { id: 'approval', icon: BadgeCheck },
  { id: 'privacy', icon: Lock },
] as const

/** Section 03: how transformation stories are published. */
export function TransformationStandards() {
  const { t } = useTranslation('pages')

  return (
    <section
      aria-labelledby={transformationsSectionIds.standardsTitle}
      className="py-14 sm:py-20"
    >
      <PageSectionHeading
        eyebrow={t('transformations.standards.eyebrow')}
        title={t('transformations.standards.title')}
        titleId={transformationsSectionIds.standardsTitle}
        description={t('transformations.standards.description')}
      />

      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {standards.map((standard) => {
          const Icon = standard.icon
          return (
            <article
              key={standard.id}
              className="min-w-0 rounded-card border border-brand-border-subtle bg-brand-background-secondary p-6"
            >
              <span className="inline-flex size-10 items-center justify-center rounded-md border border-brand-border bg-brand-background-elevated text-brand-primary">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <h3 className="mt-5 text-h4 text-brand-text">
                {t(`transformations.standards.items.${standard.id}.title`)}
              </h3>
              <p className="mt-3 text-body-small text-brand-text-secondary">
                {t(`transformations.standards.items.${standard.id}.description`)}
              </p>
            </article>
          )
        })}
      </div>
    </section>
  )
}
