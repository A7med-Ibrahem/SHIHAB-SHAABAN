import { PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Avatar, Button } from '@/components/ui'
import { cx } from '@/components/ui/shared/cx'
import { routePaths } from '@/routes/routePaths'
import { useAuth } from '@/features/auth/useAuth'
import { CoachNavigation } from './CoachNavigation'

interface CoachSidebarProps {
  readonly collapsed: boolean
  readonly onToggle: () => void
}

function getWordmarkInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase()
}

/** Permanent desktop navigation; hidden below lg where the Dialog drawer takes over. */
export function CoachSidebar({ collapsed, onToggle }: CoachSidebarProps) {
  const { t } = useTranslation()
  const brandName = t('brand:name')
  const { state } = useAuth()
  const user = state.status === 'authenticated' ? state.user : null
  const displayName = user?.fullName?.trim() || brandName

  return (
    <aside
      className={cx(
        'sticky top-0 hidden h-screen shrink-0 flex-col border-e border-brand-border-subtle bg-brand-background-elevated transition-[width] duration-200 motion-reduce:transition-none lg:flex',
        collapsed ? 'w-20' : 'w-[272px]',
      )}
    >
      <div
        className={cx(
          'flex h-16 shrink-0 items-center border-b border-brand-border-subtle',
          collapsed ? 'justify-center px-2' : 'justify-between gap-2 px-4',
        )}
      >
        <Link
          to={routePaths.coach.root}
          aria-label={brandName}
          className="min-w-0 rounded-sm text-start focus-visible:shadow-focus focus-visible:outline-none"
        >
          {collapsed ? (
            <span className="text-label font-extrabold tracking-[0.12em] text-brand-text">
              {getWordmarkInitials(brandName)}
            </span>
          ) : (
            <span className="block truncate text-label font-extrabold uppercase tracking-[0.14em] text-brand-text">
              {brandName}
            </span>
          )}
        </Link>

        {!collapsed && (
          <Button
            variant="ghost"
            size="sm"
            aria-label={t('coach:collapseSidebar')}
            onClick={onToggle}
            className="size-8 shrink-0 p-0"
          >
            <PanelLeftClose aria-hidden="true" className="size-4 rtl:-scale-x-100" />
          </Button>
        )}
      </div>

      {collapsed && (
        <div className="flex shrink-0 justify-center border-b border-brand-border-subtle px-2 py-2">
          <Button
            variant="ghost"
            size="sm"
            aria-label={t('coach:expandSidebar')}
            onClick={onToggle}
            className="size-9 p-0"
          >
            <PanelLeftOpen aria-hidden="true" className="size-4 rtl:-scale-x-100" />
          </Button>
        </div>
      )}

      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
        <CoachNavigation collapsed={collapsed} />
      </div>

      <div
        className={cx(
          'shrink-0 border-t border-brand-border-subtle py-3',
          collapsed ? 'flex justify-center px-2' : 'px-4',
        )}
      >
        <div className={cx('flex min-w-0 items-center', collapsed ? 'justify-center' : 'gap-3')}>
          <Avatar name={displayName} alt="" size="sm" />
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate text-caption font-semibold text-brand-text">{displayName}</p>
              <p className="text-overline uppercase tracking-[0.12em] text-brand-text-muted">
                {t('coach:coachRole')}
              </p>
            </div>
          )}
        </div>
      </div>
    </aside>
  )
}
