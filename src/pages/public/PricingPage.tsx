import { useTranslation } from 'react-i18next'
import { useDocumentMetadata } from '@/hooks/useDocumentMetadata'
import { PackageComparison } from './pricing/components/PackageComparison'
import { PricingCTA } from './pricing/components/PricingCTA'
import { PricingFaq } from './pricing/components/PricingFaq'
import { PricingHero } from './pricing/components/PricingHero'
import { PricingIncluded } from './pricing/components/PricingIncluded'
import { PricingOptions } from './pricing/components/PricingOptions'
import { PricingPackages } from './pricing/components/PricingPackages'

/** Public Pricing page composed from focused editorial sections. */
export function PricingPage() {
  const { t } = useTranslation('pages')

  useDocumentMetadata({
    title: t('pricing.meta.title'),
    description: t('pricing.meta.description'),
  })

  return (
    <div className="flex flex-col gap-14 sm:gap-20">
      <PricingHero />
      <PricingPackages />
      <PackageComparison />
      <PricingIncluded />
      <PricingOptions />
      <PricingFaq />
      <PricingCTA />
    </div>
  )
}
