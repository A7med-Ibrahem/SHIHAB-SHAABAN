/**
 * Transformation data contracts.
 *
 * These types are the single contract between the public gallery, a future
 * coach-dashboard editor, and the future API. The public site reads published
 * records only. The coach dashboard will create, edit, upload images for, and
 * change the publication/consent state of the same records.
 *
 * Future API shape (not implemented in this batch):
 *   GET    /api/transformations?status=published
 *   POST   /api/transformations
 *   PATCH  /api/transformations/{id}
 *   POST   /api/transformations/{id}/images
 *   DELETE /api/transformations/{id}
 */

export type TransformationPublicationStatus =
  | 'draft'
  | 'in-review'
  | 'published'
  | 'archived'

export type TransformationConsentStatus =
  | 'not-requested'
  | 'pending'
  | 'granted'
  | 'declined'
  | 'withdrawn'

export interface TransformationImage {
  /** Public path such as `/images/transformations/before/client-001.jpg`. */
  readonly src: string
  /** Verified description supplied with the record; never generated here. */
  readonly alt: string
}

export interface TransformationRecord {
  readonly id: string
  /** Verified display name or an approved anonymous label. */
  readonly clientLabel: string
  readonly beforeImage: TransformationImage | null
  readonly afterImage: TransformationImage | null
  /** Optional coach-written description. Must not contain medical claims. */
  readonly description?: string
  /** Optional human-readable duration, for example a coach-supplied timeframe. */
  readonly durationLabel?: string
  /** Optional display date or period label. */
  readonly dateLabel?: string
  readonly publicationStatus: TransformationPublicationStatus
  readonly consentStatus: TransformationConsentStatus
}

/**
 * Read-side contract a future API client will implement. The current public
 * source is an empty in-memory collection.
 */
export interface TransformationRepository {
  list(): readonly TransformationRecord[]
  listPublished(): readonly TransformationRecord[]
}
