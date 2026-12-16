import { useTranslation } from 'react-i18next'
import { useDocumentMetadata } from '@/hooks/useDocumentMetadata'
import { BrandIntroduction } from './home/BrandIntroduction'
import { HomeHero } from './home/HomeHero'
import { ProgramsPreview } from './home/ProgramsPreview'
import { TestimonialsPreview } from './home/TestimonialsPreview'
import { TrainingServices } from './home/TrainingServices'
import { TransformationsPreview } from './home/TransformationsPreview'
import { WhatsAppConversion } from './home/WhatsAppConversion'

/** Public homepage composed from focused, composable section components. */
export function HomePage() {
  const { i18n } = useTranslation()
  const isAr = i18n.language === 'ar'

  useDocumentMetadata({
    title: isAr
      ? 'شهاب شعبان | تدريب شخصي وتدريب لياقة بدنية'
      : 'Shihab Shaaban | Personal Training & Fitness Coaching',
    description: isAr
      ? 'اكتشف التدريب الشخصي والتدريب الرياضي وبرامج اللياقة مع شهاب شعبان.'
      : 'Discover personal training, fitness coaching and training programs with Shihab Shaaban.',
  })

  return (
    <div className="flex flex-col gap-14 sm:gap-20">
      <HomeHero />
      <BrandIntroduction />
      <TrainingServices />
      <ProgramsPreview />
      <TransformationsPreview />
      <TestimonialsPreview />
      <WhatsAppConversion />
    </div>
  )
}
