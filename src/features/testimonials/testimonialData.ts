import type { TestimonialRecord } from './types'

/**
 * Published testimonial source.
 *
 * Intentionally empty: no review, name, rating, or quote may be invented.
 * A future coach-dashboard task replaces this constant with an API call that
 * returns the same shape after consent and approval.
 */
export const testimonialRecords: readonly TestimonialRecord[] = []

/** Public visibility rule shared by the page and a future API query. */
export function isPublishableTestimonial(record: TestimonialRecord): boolean {
  return record.publicationStatus === 'published' && record.consentStatus === 'granted'
}

export function selectPublishedTestimonials(
  records: readonly TestimonialRecord[],
): readonly TestimonialRecord[] {
  return records.filter(isPublishableTestimonial)
}
