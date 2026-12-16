import { TransformationGallery } from '@/components/common/public/TransformationGallery'
import {
  selectPublishedTransformations,
} from '@/features/transformations/transformationData'
import type { TransformationRecord } from '@/features/transformations/types'

/**
 * Development-only preview records.
 *
 * These are deliberately obvious QA fixtures (`Preview record ...`) with no
 * images and no real client details. They exist to exercise multiple gallery
 * cards, horizontal browsing, the comparison slider, and the publication and
 * consent filter. The production sources stay empty, and this module is only
 * imported from a branch removed from production builds.
 */
const previewRecords: readonly TransformationRecord[] = [
  {
    id: 'preview-published-a',
    clientLabel: 'Preview record A',
    beforeImage: null,
    afterImage: null,
    description: 'Preview description for interaction QA. Not a real client.',
    durationLabel: 'Preview duration',
    dateLabel: 'Preview date',
    publicationStatus: 'published',
    consentStatus: 'granted',
  },
  {
    id: 'preview-published-b',
    clientLabel: 'Preview record B',
    beforeImage: null,
    afterImage: null,
    description: 'Second preview description. Not a real client.',
    dateLabel: 'Preview date',
    publicationStatus: 'published',
    consentStatus: 'granted',
  },
  {
    id: 'preview-published-c',
    clientLabel: 'Preview record C',
    beforeImage: null,
    afterImage: null,
    publicationStatus: 'published',
    consentStatus: 'granted',
  },
  {
    id: 'preview-no-consent',
    clientLabel: 'Preview record D (must be hidden)',
    beforeImage: null,
    afterImage: null,
    publicationStatus: 'published',
    consentStatus: 'declined',
  },
  {
    id: 'preview-draft',
    clientLabel: 'Preview record E (must be hidden)',
    beforeImage: null,
    afterImage: null,
    publicationStatus: 'draft',
    consentStatus: 'granted',
  },
]

/** Standalone development route used for gallery and slider QA. */
export default function TransformationPreview() {
  const published = selectPublishedTransformations(previewRecords)

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-overline font-bold uppercase tracking-[0.14em] text-brand-primary">
        Development only
      </p>
      <h1 className="mt-3 text-h2 text-brand-text">Transformation gallery preview</h1>
      <p className="mt-4 max-w-3xl text-body-small text-brand-text-secondary">
        Preview records are fabricated only for local QA. They are excluded from
        production builds. Showing {published.length} of {previewRecords.length} records
        after the publication and consent filter.
      </p>

      <div className="mt-8">
        <TransformationGallery
          records={published}
          emptyTitle="No preview records"
          emptyDescription="The preview filter returned no records."
        />
      </div>
    </div>
  )
}
