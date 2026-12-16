import { useTranslation } from 'react-i18next'
import { WhatsAppLink } from '@/components/common/public/WhatsAppLink'

/** Primary conversion band. The empty message keeps this href the exact base URL. */
export function WhatsAppConversion() {
  const { t } = useTranslation('public')

  return (
    <section
      aria-labelledby="home-whatsapp-title"
      className="relative overflow-hidden rounded-card border border-brand-border-strong bg-brand-background-elevated px-6 py-12 sm:px-10 sm:py-16 lg:px-14"
    >
      <div aria-hidden="true" className="absolute inset-y-0 start-0 w-1 bg-brand-primary" />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-center lg:gap-14">
        <div className="min-w-0">
          <p className="text-overline font-bold uppercase tracking-[0.16em] text-brand-primary">
            {t('home.whatsapp.eyebrow')}
          </p>
          <h2 id="home-whatsapp-title" className="mt-3 text-h3 text-brand-text sm:text-h2">
            {t('home.whatsapp.title')}
          </h2>
          <p className="mt-4 max-w-2xl text-body-large text-brand-text-secondary">
            {t('home.whatsapp.description')}
          </p>
        </div>

        <div className="flex flex-col items-start gap-4">
          <WhatsAppLink
            label={t('home.whatsapp.button')}
            message=""
            className="min-h-12 px-6 text-body-small"
          />
          <p className="text-caption uppercase tracking-[0.14em] text-brand-text-muted">
            {t('home.whatsapp.note')}
          </p>
        </div>
      </div>
    </section>
  )
}
