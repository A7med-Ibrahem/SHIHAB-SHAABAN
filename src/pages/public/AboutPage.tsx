import { useTranslation } from 'react-i18next'
import { useDocumentMetadata } from '@/hooks/useDocumentMetadata'
import { AboutCTA } from './about/components/AboutCTA'
import { AboutHero } from './about/components/AboutHero'
import { CoachIntroduction } from './about/components/CoachIntroduction'
import { CoachingApproach } from './about/components/CoachingApproach'
import { TrainingForEveryone } from './about/components/TrainingForEveryone'
import { TrainingFormats } from './about/components/TrainingFormats'
import { TrainingPhilosophy } from './about/components/TrainingPhilosophy'
import { WhyChooseShihab } from './about/components/WhyChooseShihab'

/** Public About page composed from focused editorial sections. */
export function AboutPage() {
  const { t } = useTranslation('public')

  useDocumentMetadata({
    title: t('about.meta.title'),
    description: t('about.meta.description'),
  })

  return (
    <div className="flex flex-col gap-14 sm:gap-20">
      <AboutHero />
      <CoachIntroduction />
      <TrainingPhilosophy />
      <CoachingApproach />
      <TrainingFormats />
      <TrainingForEveryone />
      <WhyChooseShihab />
      <AboutCTA />
    </div>
  )
}
