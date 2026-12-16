import { Fragment } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Tooltip } from '@/components/ui'
import { coachNavGroups, isCoachNavItemActive, type CoachNavItem } from '../coachNavigation'

interface CoachNavigationProps {
  readonly collapsed?: boolean
  readonly onNavigate?: () => void
}

interface NavItemLinkProps {
  readonly item: CoachNavItem
  readonly active: boolean
  readonly collapsed: boolean
  readonly onNavigate?: () => void
}

const itemClass = (active: boolean, collapsed: boolean): string =>
  [
    'flex h-10 items-center rounded-md border-s-2 text-label font-semibold transition-colors duration-150 motion-reduce:transition-none focus-visible:shadow-focus focus-visible:outline-none',
    collapsed ? 'justify-center' : 'gap-3 px-3',
    active
      ? 'border-brand-primary bg-brand-primary-subtle text-brand-text'
      : 'border-transparent text-brand-text-secondary hover:bg-brand-surface-muted hover:text-brand-text',
  ].join(' ')

// The Task 05 Tooltip is centred physically; for a narrow sidebar, anchor it to
// the inline end instead so RTL cannot clip it or create horizontal overflow.
const collapsedTooltipClass = [
  'w-full',
  '[&_[role=tooltip]]:left-auto',
  '[&_[role=tooltip]]:start-full',
  '[&_[role=tooltip]]:ms-2',
  '[&_[role=tooltip]]:translate-x-0',
  '[&_[role=tooltip]]:bottom-auto',
  '[&_[role=tooltip]]:top-1/2',
  '[&_[role=tooltip]]:-translate-y-1/2',
].join(' ')

function NavItemLink({
  item,
  active,
  collapsed,
  onNavigate,
}: NavItemLinkProps) {
  const { t } = useTranslation()

  return (
    <NavLink
      to={item.to}
      end={item.key === 'dashboard'}
      onClick={onNavigate}
      aria-label={collapsed ? t(item.labelKey) : undefined}
      className={itemClass(active, collapsed)}
    >
      <item.icon aria-hidden="true" className="size-5 shrink-0" />
      {!collapsed && <span className="min-w-0 truncate">{t(item.labelKey)}</span>}
    </NavLink>
  )
}

/** Shared coach navigation list used by the desktop sidebar and mobile drawer. */
export function CoachNavigation({ collapsed = false, onNavigate }: CoachNavigationProps) {
  const { t } = useTranslation()
  const { pathname } = useLocation()

  return (
    <div className="flex flex-col gap-5">
      {coachNavGroups.map((group) => (
        <nav key={group.key} aria-label={t(group.labelKey)} className="flex flex-col gap-1">
          {!collapsed && (
            <p className="mb-1 px-3 text-overline font-bold uppercase tracking-[0.12em] text-brand-text-muted">
              {t(group.labelKey)}
            </p>
          )}

          {group.items.map((item) => {
            const active = isCoachNavItemActive(item, pathname)
            const link = (
              <NavItemLink
                key={item.key}
                item={item}
                active={active}
                collapsed={collapsed}
                onNavigate={onNavigate}
              />
            )

            return collapsed ? (
              <Tooltip key={item.key} content={t(item.labelKey)} className={collapsedTooltipClass}>
                {link}
              </Tooltip>
            ) : (
              <Fragment key={item.key}>{link}</Fragment>
            )
          })}
        </nav>
      ))}
    </div>
  )
}
