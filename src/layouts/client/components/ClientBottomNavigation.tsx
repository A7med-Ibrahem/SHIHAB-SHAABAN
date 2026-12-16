import { Ellipsis } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { NavLink, useLocation } from 'react-router-dom'
import { clientBottomItems, isClientNavItemActive } from '../clientNavigation'

interface ClientBottomNavigationProps {
  readonly onOpenMore: () => void
  readonly moreOpen: boolean
}

const itemClass = (active: boolean): string =>
  [
    'flex min-w-0 flex-col items-center justify-center gap-1 border-t-2 px-1 pt-2 pb-1 text-overline font-semibold transition-colors duration-150 motion-reduce:transition-none focus-visible:shadow-focus focus-visible:outline-none',
    active
      ? 'border-brand-primary bg-brand-primary-subtle text-brand-text'
      : 'border-transparent text-brand-text-secondary hover:bg-brand-surface-muted hover:text-brand-text',
  ].join(' ')

/** Primary destinations only; secondary links live in the More dialog. */
export function ClientBottomNavigation({
  onOpenMore,
  moreOpen,
}: ClientBottomNavigationProps) {
  const { t } = useTranslation()
  const { pathname } = useLocation()

  return (
    <nav
      aria-label={t('client:bottomNavLabel')}
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-brand-border-subtle bg-brand-background-elevated pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      {clientBottomItems.map((item) => (
        <NavLink
          key={item.key}
          to={item.to}
          end
          aria-label={t(item.shortLabelKey)}
          className={itemClass(isClientNavItemActive(item, pathname))}
        >
          <item.icon aria-hidden="true" className="size-5 shrink-0" />
          <span className="w-full truncate text-center">{t(item.shortLabelKey)}</span>
        </NavLink>
      ))}

      <button
        type="button"
        onClick={onOpenMore}
        aria-label={t('client:moreMenu')}
        aria-haspopup="dialog"
        aria-expanded={moreOpen}
        aria-controls="client-more-navigation"
        className={itemClass(moreOpen)}
      >
        <Ellipsis aria-hidden="true" className="size-5 shrink-0" />
        <span className="w-full truncate text-center">{t('client:more')}</span>
      </button>
    </nav>
  )
}
