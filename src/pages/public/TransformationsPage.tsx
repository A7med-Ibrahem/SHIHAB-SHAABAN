import { useTranslation } from 'react-i18next'
import { useDocumentMetadata } from '@/hooks/useDocumentMetadata'
import { TransformationGallerySection } from './transformations/components/TransformationGallerySection'
import { TransformationStandards } from './transformations/components/TransformationStandards'
import { TransformationsCTA } from './transformations/components/TransformationsCTA'
import { TransformationsHero } from './transformations/components/TransformationsHero'

/** Public Transformations page composed from focused editorial sections. */
export function TransformationsPage() {
  const { t } = useTranslation('pages')

  useDocumentMetadata({
    title: t('transformations.meta.title'),
    description: t('transformations.meta.description'),
  })

  return (
    <div className="flex flex-col gap-14 sm:gap-20">
      <TransformationsHero />
      <TransformationGallerySection />
      <TransformationStandards />
      <TransformationsCTA />
    </div>
  )
}
