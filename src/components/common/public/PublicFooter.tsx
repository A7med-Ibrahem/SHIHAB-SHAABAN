import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { routePaths } from '@/routes/routePaths'
import { WhatsAppLink } from './WhatsAppLink'
import { footerQuickLinks } from './publicNavigation'

const serviceKeys = [
  'personalTraining',
  'onlineCoaching',
  'weightLoss',
  'muscleBuilding',
  'bodyRecomposition',
  'strengthTraining',
] as const

const socialKeys = ['instagram', 'facebook', 'youtube'] as const

const headingClass =
  'text-overline font-bold uppercase tracking-[0.14em] text-brand-text-secondary'
const linkClass =
  'inline-block rounded-sm text-body-small text-brand-text-secondary transition-colors duration-150 motion-reduce:transition-none hover:text-brand-text focus-visible:shadow-focus focus-visible:outline-none'

/** Public shell footer. Service and social entries are labels only — no invented URLs or figures. */
export function PublicFooter() {
  const { t } = useTranslation('public')
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t border-brand-border-subtle bg-brand-background-secondary">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <section aria-labelledby="footer-brand-heading">
            <h2 id="footer-brand-heading" className="text-label font-extrabold uppercase tracking-[0.16em] text-brand-text">
              <Link
                to={routePaths.public.home}
                className="rounded-sm focus-visible:shadow-focus focus-visible:outline-none"
              >
                {t('brand:name')}
              </Link>
            </h2>
            <p className="mt-2 text-overline uppercase tracking-[0.14em] text-brand-text-secondary">
              {t('brand:descriptor')}
            </p>
            <p className="mt-4 max-w-xs text-body-small text-brand-text-secondary">
              {t('footerDescription')}
            </p>
          </section>

          <nav aria-label={t('footerNavLabel')}>
            <h2 className={headingClass}>{t('footerQuickLinks')}</h2>
            <ul className="mt-4 space-y-2">
              {footerQuickLinks.map((item) => (
                <li key={item.key}>
                  <Link to={item.to} className={linkClass}>
                    {t(item.labelKey)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <section aria-labelledby="footer-services-heading">
            <h2 id="footer-services-heading" className={headingClass}>
              {t('footerServices')}
            </h2>
            <ul className="mt-4 space-y-2 text-body-small text-brand-text-secondary">
              {serviceKeys.map((key) => (
                <li key={key}>{t(`services.${key}`)}</li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="footer-contact-heading">
            <h2 id="footer-contact-heading" className={headingClass}>
              {t('footerContact')}
            </h2>
            <div className="mt-4">
              <WhatsAppLink
                variant="text"
                label={t('whatsapp.contactButton')}
                message={t('whatsapp.contactMessage')}
              />
            </div>
            <ul className="mt-4 space-y-2 text-body-small text-brand-text-secondary">
              {socialKeys.map((key) => (
                <li key={key}>
                  <span>{t(key)}</span>
                  <span className="text-brand-text-muted"> — {t('socialComingSoon')}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-brand-border-subtle pt-6 text-caption text-brand-text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {currentYear} {t('brand:name')}. {t('copyright')}
          </p>
          <p className="text-overline uppercase tracking-[0.12em]">{t('brand:descriptor')}</p>
        </div>
      </div>
    </footer>
  )
}
