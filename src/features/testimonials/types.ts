/**
 * Testimonial data contracts.
 *
 * The public site renders approved records only. The future coach dashboard
 * will collect the quote, optional client photo, optional rating, and consent.
 * No sample or placeholder testimonial is shipped.
 */

export type TestimonialPublicationStatus =
  | 'draft'
  | 'in-review'
  | 'published'
  | 'archived'

export type TestimonialConsentStatus =
  | 'not-requested'
  | 'pending'
  | 'granted'
  | 'declined'
  | 'withdrawn'

export interface TestimonialRecord {
  readonly id: string
  readonly quote: string
  /** Verified display name or an approved anonymous label. */
  readonly clientLabel: string
  /** Optional approved client photograph path. */
  readonly clientPhoto: string | null
  /** Optional verified rating from 1 to 5; rendered only when supplied. */
  readonly rating: 1 | 2 | 3 | 4 | 5 | null
  readonly publicationStatus: TestimonialPublicationStatus
  readonly consentStatus: TestimonialConsentStatus
}

export interface TestimonialRepository {
  list(): readonly TestimonialRecord[]
  listPublished(): readonly TestimonialRecord[]
}
