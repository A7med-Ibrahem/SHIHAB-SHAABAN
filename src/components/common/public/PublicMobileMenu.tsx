import { useTranslation } from 'react-i18next'
import { Link, NavLink } from 'react-router-dom'
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher'
import { Dialog } from '@/components/ui'
import { routePaths } from '@/routes/routePaths'
import { WhatsAppLink } from './WhatsAppLink'
import { publicNavItems } from './publicNavigation'

interface PublicMobileMenuProps {
  readonly open: boolean
  readonly onClose: () => void
}

const menuLinkClass = ({ isActive }: { isActive: boolean }) =>
  [
    'block rounded-md border-s-2 px-3 py-2.5 text-body-small font-semibold transition-colors duration-150 motion-reduce:transition-none focus-visible:shadow-focus focus-visible:outline-none',
    isActive
      ? 'border-brand-primary bg-brand-primary-subtle text-brand-text'
      : 'border-transparent text-brand-text-secondary hover:bg-brand-surface-muted hover:text-brand-text',
  ].join(' ')

const loginLinkClass =
  'rounded-md px-2 py-2 text-body-small font-semibold text-brand-text-secondary transition-colors duration-150 motion-reduce:transition-none hover:text-brand-text focus-visible:shadow-focus focus-visible:outline-none'

/** Dialog-based mobile navigation: Escape, focus trap, focus restore and scroll lock are built in. */
export function PublicMobileMenu({ open, onClose }: PublicMobileMenuProps) {
  const { t } = useTranslation('public')

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t('menu')}
      description={t('menuDescription')}
      size="sm"
    >
      <div id="public-mobile-menu" className="flex flex-col gap-5">
        <nav aria-label={t('mainNavLabel')} className="flex flex-col gap-1">
          {publicNavItems.map((item) => (
            <NavLink
              key={item.key}
              to={item.to}
              end={item.key === 'home'}
              onClick={onClose}
              className={menuLinkClass}
            >
              {t(item.labelKey)}
            </NavLink>
          ))}
        </nav>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-brand-border-subtle pt-4">
          <LanguageSwitcher />
          <Link to={routePaths.public.login} onClick={onClose} className={loginLinkClass}>
            {t('navigation:login')}
          </Link>
        </div>

        <WhatsAppLink
          label={t('whatsapp.applyButton')}
          message={t('whatsapp.applyMessage')}
          className="w-full"
          onNavigate={onClose}
        />
      </div>
    </Dialog>
  )
}
