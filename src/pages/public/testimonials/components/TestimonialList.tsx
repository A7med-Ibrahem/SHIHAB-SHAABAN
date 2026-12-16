import { MessageSquareText } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { EmptyState } from '@/components/ui'
import { WhatsAppLink } from '@/components/common/public/WhatsAppLink'
import { PageSectionHeading } from '@/components/common/public/PageSectionHeading'
import { TestimonialCard } from '@/components/common/public/TestimonialCard'
import {
  selectPublishedTestimonials,
  testimonialRecords,
} from '@/features/testimonials/testimonialData'
import { testimonialsSectionIds, testimonialsWhatsAppActions } from '../testimonialsContent'

const publishedTestimonials = selectPublishedTestimonials(testimonialRecords)

/**
 * Section 03: approved testimonials.
 *
 * The production source is empty until real reviews exist with consent and
 * approval, so the section shows a professional empty state instead of any
 * invented review, name, or rating.
 */
export function TestimonialList() {
  const { t } = useTranslation('pages')
  const action = testimonialsWhatsAppActions.empty

  return (
    <section aria-labelledby={testimonialsSectionIds.listTitle} className="py-14 sm:py-20">
      <PageSectionHeading
        eyebrow={t('testimonials.list.eyebrow')}
        title={t('testimonials.list.title')}
        titleId={testimonialsSectionIds.listTitle}
        description={t('testimonials.list.description')}
      />

      <div className="mt-10">
        {publishedTestimonials.length === 0 ? (
          <EmptyState
            icon={<MessageSquareText />}
            title={t('testimonials.empty.title')}
            description={t('testimonials.empty.description')}
            action={
              <WhatsAppLink
                label={t(action.labelKey)}
                message={t(action.messageKey)}
                className="w-full sm:w-auto"
              />
            }
          />
        ) : (
          <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {publishedTestimonials.map((record) => (
              <li key={record.id} className="min-w-0">
                <TestimonialCard record={record} />
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="mt-4 text-caption text-brand-text-muted">
        {t('testimonials.list.note')}
      </p>
    </section>
  )
}
