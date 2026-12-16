import { useTranslation } from 'react-i18next'
import { useDocumentMetadata } from '@/hooks/useDocumentMetadata'
import { TestimonialList } from './testimonials/components/TestimonialList'
import { TestimonialStandards } from './testimonials/components/TestimonialStandards'
import { TestimonialsCTA } from './testimonials/components/TestimonialsCTA'
import { TestimonialsHero } from './testimonials/components/TestimonialsHero'

/** Public Testimonials page composed from focused editorial sections. */
export function TestimonialsPage() {
  const { t } = useTranslation('pages')

  useDocumentMetadata({
    title: t('testimonials.meta.title'),
    description: t('testimonials.meta.description'),
  })

  return (
    <div className="flex flex-col gap-14 sm:gap-20">
      <TestimonialsHero />
      <TestimonialStandards />
      <TestimonialList />
      <TestimonialsCTA />
    </div>
  )
}
