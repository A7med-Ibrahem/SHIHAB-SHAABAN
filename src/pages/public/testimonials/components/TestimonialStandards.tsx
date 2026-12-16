import { BadgeCheck, MessageSquareText, ShieldCheck } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { PageSectionHeading } from '@/components/common/public/PageSectionHeading'
import { testimonialsSectionIds } from '../testimonialsContent'

const standards = [
  { id: 'consent', icon: ShieldCheck },
  { id: 'verified', icon: BadgeCheck },
  { id: 'words', icon: MessageSquareText },
] as const

/** Section 02: how testimonials are collected and published. */
export function TestimonialStandards() {
  const { t } = useTranslation('pages')

  return (
    <section
      aria-labelledby={testimonialsSectionIds.standardsTitle}
      className="py-14 sm:py-20"
    >
      <PageSectionHeading
        eyebrow={t('testimonials.standards.eyebrow')}
        title={t('testimonials.standards.title')}
        titleId={testimonialsSectionIds.standardsTitle}
        description={t('testimonials.standards.description')}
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
                {t(`testimonials.standards.items.${standard.id}.title`)}
              </h3>
              <p className="mt-3 text-body-small text-brand-text-secondary">
                {t(`testimonials.standards.items.${standard.id}.description`)}
              </p>
            </article>
          )
        })}
      </div>
    </section>
  )
}
