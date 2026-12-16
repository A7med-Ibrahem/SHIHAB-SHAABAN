import { Quote, Star } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { TestimonialRecord } from '@/features/testimonials/types'

/**
 * Reusable testimonial card.
 *
 * Only rendered for approved records. The client photo and rating appear only
 * when the record supplies them, so nothing is implied or fabricated.
 */
export function TestimonialCard({ record }: { readonly record: TestimonialRecord }) {
  const { t } = useTranslation('pages')
  const rating = record.rating

  return (
    <article className="flex h-full min-w-0 flex-col rounded-card border border-brand-border-subtle bg-brand-background-secondary p-6 sm:p-8">
      <Quote aria-hidden="true" className="size-7 shrink-0 text-brand-primary" />

      <blockquote className="mt-5 flex-1">
        <p className="text-body-large text-brand-text">“{record.quote}”</p>
      </blockquote>

      {rating !== null && (
        <div
          role="img"
          aria-label={t('testimonials.card.ratingLabel', { value: rating })}
          className="mt-6 flex items-center gap-1"
        >
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              aria-hidden="true"
              className={
                star <= rating
                  ? 'size-4 fill-brand-primary text-brand-primary'
                  : 'size-4 text-brand-border-strong'
              }
            />
          ))}
        </div>
      )}

      <div className="mt-6 flex items-center gap-3 border-t border-brand-border-subtle pt-5">
        {record.clientPhoto ? (
          <img
            src={record.clientPhoto}
            alt={t('testimonials.card.photoAlt', { name: record.clientLabel })}
            loading="lazy"
            decoding="async"
            className="size-11 shrink-0 rounded-full border border-brand-border object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-brand-border bg-brand-background-elevated text-label font-bold text-brand-text-secondary"
          >
            {record.clientLabel.trim().charAt(0).toUpperCase() || '★'}
          </span>
        )}
        <p className="min-w-0 break-words text-label font-semibold text-brand-text">
          {record.clientLabel}
        </p>
      </div>
    </article>
  )
}
