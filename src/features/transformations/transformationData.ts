import type { TransformationRecord } from './types'

/**
 * Published transformation source.
 *
 * Intentionally empty: no client identity, image, or result may be invented.
 * Records are added only after the client gives consent and the coach approves
 * publication. A future coach-dashboard task replaces this constant with an API
 * call that returns the same shape.
 */
export const transformationRecords: readonly TransformationRecord[] = []

/** Public visibility rule shared by the gallery and a future API query. */
export function isPublishableTransformation(record: TransformationRecord): boolean {
  return record.publicationStatus === 'published' && record.consentStatus === 'granted'
}

/** Filters an arbitrary collection to the records the public gallery may show. */
export function selectPublishedTransformations(
  records: readonly TransformationRecord[],
): readonly TransformationRecord[] {
  return records.filter(isPublishableTransformation)
}
