import { useTranslation } from 'react-i18next'
import { useDocumentMetadata } from '@/hooks/useDocumentMetadata'
import { ServiceAudience } from './services/components/ServiceAudience'
import { ServiceFormats } from './services/components/ServiceFormats'
import { ServiceOfferings } from './services/components/ServiceOfferings'
import { ServiceProcess } from './services/components/ServiceProcess'
import { ServicesCTA } from './services/components/ServicesCTA'
import { ServicesHero } from './services/components/ServicesHero'

/** Public Services page composed from focused editorial sections. */
export function ServicesPage() {
  const { t } = useTranslation('pages')

  useDocumentMetadata({
    title: t('services.meta.title'),
    description: t('services.meta.description'),
  })

  return (
    <div className="flex flex-col gap-14 sm:gap-20">
      <ServicesHero />
      <ServiceOfferings />
      <ServiceProcess />
      <ServiceFormats />
      <ServiceAudience />
      <ServicesCTA />
    </div>
  )
}
