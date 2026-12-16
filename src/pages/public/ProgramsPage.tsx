import { useTranslation } from 'react-i18next'
import { useDocumentMetadata } from '@/hooks/useDocumentMetadata'
import { ProgramBenefits } from './programs/components/ProgramBenefits'
import { ProgramCategories } from './programs/components/ProgramCategories'
import { ProgramDetails } from './programs/components/ProgramDetails'
import { ProgramProcess } from './programs/components/ProgramProcess'
import { ProgramsCTA } from './programs/components/ProgramsCTA'
import { ProgramsHero } from './programs/components/ProgramsHero'

/** Public Programs page composed from focused editorial sections. */
export function ProgramsPage() {
  const { t } = useTranslation('pages')

  useDocumentMetadata({
    title: t('programs.meta.title'),
    description: t('programs.meta.description'),
  })

  return (
    <div className="flex flex-col gap-14 sm:gap-20">
      <ProgramsHero />
      <ProgramCategories />
      <ProgramDetails />
      <ProgramProcess />
      <ProgramBenefits />
      <ProgramsCTA />
    </div>
  )
}
