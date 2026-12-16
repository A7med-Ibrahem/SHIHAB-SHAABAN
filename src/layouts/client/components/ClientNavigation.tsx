import { NavLink, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { clientNavGroups, isClientNavItemActive, type ClientNavItem } from '../clientNavigation'

interface ClientNavigationProps {
  readonly variant?: 'sidebar' | 'dialog'
  readonly onNavigate?: () => void
}

interface ClientNavLinkProps {
  readonly item: ClientNavItem
  readonly active: boolean
  readonly variant: 'sidebar' | 'dialog'
  readonly onNavigate?: () => void
}

const itemClass = (active: boolean, variant: 'sidebar' | 'dialog'): string =>
  [
    'flex items-center rounded-md border-s-2 text-label font-semibold transition-colors duration-150 motion-reduce:transition-none focus-visible:shadow-focus focus-visible:outline-none',
    variant === 'dialog' ? 'h-11 gap-3 px-3' : 'h-10 gap-3 px-3',
    active
      ? 'border-brand-primary bg-brand-primary-subtle text-brand-text'
      : 'border-transparent text-brand-text-secondary hover:bg-brand-surface-muted hover:text-brand-text',
  ].join(' ')

function ClientNavLink({ item, active, variant, onNavigate }: ClientNavLinkProps) {
  const { t } = useTranslation()

  return (
    <NavLink
      to={item.to}
      end
      onClick={onNavigate}
      aria-label={t(item.labelKey)}
      className={itemClass(active, variant)}
    >
      <item.icon aria-hidden="true" className="size-5 shrink-0" />
      <span className="min-w-0 truncate">{t(item.labelKey)}</span>
    </NavLink>
  )
}

/** Shared grouped links used by the desktop sidebar and the More dialog. */
export function ClientNavigation({ variant = 'sidebar', onNavigate }: ClientNavigationProps) {
  const { t } = useTranslation()
  const { pathname } = useLocation()

  return (
    <div className="flex flex-col gap-5">
      {clientNavGroups.map((group) => (
        <nav key={group.key} aria-label={t(group.labelKey)} className="flex flex-col gap-1">
          <p className="mb-1 px-3 text-overline font-bold uppercase tracking-[0.12em] text-brand-text-muted">
            {t(group.labelKey)}
          </p>
          {group.items.map((item) => (
            <ClientNavLink
              key={item.key}
              item={item}
              active={isClientNavItemActive(item, pathname)}
              variant={variant}
              onNavigate={onNavigate}
            />
          ))}
        </nav>
      ))}
    </div>
  )
}
