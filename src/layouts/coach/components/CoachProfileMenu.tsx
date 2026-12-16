import { ChevronDown, LogOut, Settings } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import {
  Avatar,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownSeparator,
  DropdownTrigger,
} from '@/components/ui'
import { useAuth } from '@/features/auth/useAuth'
import { routePaths } from '@/routes/routePaths'

export function CoachProfileMenu() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { state, logout } = useAuth()
  const user = state.status === 'authenticated' ? state.user : null
  const displayName = user?.fullName?.trim() || t('brand:name')
  const email = user?.email ?? ''

  async function handleLogout() {
    await logout()
    navigate(routePaths.public.login, { replace: true })
  }

  return (
    <Dropdown>
      <DropdownTrigger
        variant="ghost"
        size="sm"
        aria-label={t('coach:profileMenu')}
        className="gap-1 px-1 sm:px-2"
      >
        <Avatar name={displayName} alt="" size="sm" />
        <ChevronDown
          aria-hidden="true"
          className="hidden size-4 shrink-0 text-brand-text-secondary rtl:-scale-x-100 sm:block"
        />
      </DropdownTrigger>

      <DropdownMenu align="end" className="w-64">
        <div className="px-3 py-2 text-start">
          <p className="truncate text-label font-semibold text-brand-text">{displayName}</p>
          <p className="truncate text-caption text-brand-text-secondary">{email || t('coach:coachAccount')}</p>
        </div>
        <DropdownSeparator />
        <DropdownItem icon={<Settings />} onSelect={() => navigate(routePaths.coach.settings)}>
          {t('coach:items.settings')}
        </DropdownItem>
        <DropdownItem icon={<LogOut />} onSelect={() => { void handleLogout() }}>
          {t('coach:logout')}
        </DropdownItem>
      </DropdownMenu>
    </Dropdown>
  )
}
