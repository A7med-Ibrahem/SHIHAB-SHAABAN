import { useTranslation } from 'react-i18next'
import { WhatsAppLink } from '@/components/common/public/WhatsAppLink'
import { PageSectionHeading } from '@/components/common/public/PageSectionHeading'
import { TransformationGallery } from '@/components/common/public/TransformationGallery'
import {
  selectPublishedTransformations,
  transformationRecords,
} from '@/features/transformations/transformationData'
import {
  transformationsSectionIds,
  transformationsWhatsAppActions,
} from '../transformationsContent'

const publishedTransformations = selectPublishedTransformations(transformationRecords)

/**
 * Section 02: published client transformations.
 *
 * The production source is empty until real records exist with consent and
 * approval, so this section renders its professional empty state. The gallery
 * still supports multiple records, horizontal browsing, and the comparison
 * slider for when they arrive.
 */
export function TransformationGallerySection() {
  const { t } = useTranslation('pages')
  const action = transformationsWhatsAppActions.empty

  return (
    <section aria-labelledby={transformationsSectionIds.galleryTitle} className="py-14 sm:py-20">
      <PageSectionHeading
        eyebrow={t('transformations.gallery.eyebrow')}
        title={t('transformations.gallery.title')}
        titleId={transformationsSectionIds.galleryTitle}
        description={t('transformations.gallery.description')}
      />

      <div className="mt-10">
        <TransformationGallery
          records={publishedTransformations}
          emptyTitle={t('transformations.empty.title')}
          emptyDescription={t('transformations.empty.description')}
          emptyAction={
            <WhatsAppLink
              label={t(action.labelKey)}
              message={t(action.messageKey)}
              className="w-full sm:w-auto"
            />
          }
        />
      </div>

      <p className="mt-4 text-caption text-brand-text-muted">
        {t('transformations.gallery.emptyNote')}
      </p>
    </section>
  )
}
