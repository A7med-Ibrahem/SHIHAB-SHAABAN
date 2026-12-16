import { Bell, Menu } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router-dom'
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher'
import { Button, Dropdown, DropdownMenu, DropdownTrigger } from '@/components/ui'
import { resolveCoachRoute } from '../coachNavigation'
import { CoachProfileMenu } from './CoachProfileMenu'

interface CoachTopbarProps {
  readonly onOpenMobileNav: () => void
  readonly mobileNavOpen: boolean
}

/** Route-aware page title plus shell controls; title stays visible at all widths. */
export function CoachTopbar({ onOpenMobileNav, mobileNavOpen }: CoachTopbarProps) {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const route = resolveCoachRoute(pathname)

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b border-brand-border-subtle bg-brand-background px-4 sm:gap-3 sm:px-6 lg:px-8">
      <Button
        variant="ghost"
        size="sm"
        aria-label={t('coach:openNavigation')}
        aria-haspopup="dialog"
        aria-expanded={mobileNavOpen}
        aria-controls="coach-mobile-navigation"
        onClick={onOpenMobileNav}
        className="size-9 shrink-0 p-0 lg:hidden"
      >
        <Menu aria-hidden="true" className="size-5" />
      </Button>

      <div className="min-w-0 flex-1">
        <p className="truncate text-overline uppercase tracking-[0.12em] text-brand-text-muted">
          <span className="sr-only">{t('coach:currentSection')}: </span>
          {t(route.groupLabelKey)}
        </p>
        <h1 className="truncate text-h4 text-brand-text">{t(route.titleKey)}</h1>
      </div>

      <LanguageSwitcher />

      <Dropdown>
        <DropdownTrigger
          variant="ghost"
          size="sm"
          aria-label={t('coach:notifications')}
          className="size-9 shrink-0 p-0"
        >
          <Bell aria-hidden="true" className="size-5" />
        </DropdownTrigger>
        <DropdownMenu align="end" className="w-64 p-3">
          <div role="status" className="flex flex-col gap-1 text-start">
            <p className="text-label font-semibold text-brand-text">
              {t('coach:notifications')}
            </p>
            <p className="text-body-small text-brand-text-secondary">
              {t('coach:notificationsEmpty')}
            </p>
            <p className="text-caption text-brand-text-muted">
              {t('coach:notificationsEmptyDescription')}
            </p>
          </div>
        </DropdownMenu>
      </Dropdown>

      <CoachProfileMenu />
    </header>
  )
}
