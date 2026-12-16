import { ChevronDown, CreditCard, LogOut, UserRound } from 'lucide-react'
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

/** Client identity and account navigation. */
export function ClientProfileMenu() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { state, logout } = useAuth()
  const user = state.status === 'authenticated' ? state.user : null
  const displayName = user?.fullName?.trim() || t('client:clientAccount')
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
        aria-label={t('client:profileMenu')}
        className="gap-1 px-1 sm:px-2"
      >
        <Avatar name={displayName} alt="" size="sm" />
        <ChevronDown
          aria-hidden="true"
          className="hidden size-4 shrink-0 text-brand-text-secondary rtl:-scale-x-100 sm:block"
        />
      </DropdownTrigger>

      <DropdownMenu align="end" className="w-60">
        <div className="px-3 py-2 text-start">
          <p className="truncate text-label font-semibold text-brand-text">{displayName}</p>
          <p className="truncate text-caption text-brand-text-secondary">{email || t('client:clientAccount')}</p>
        </div>
        <DropdownSeparator />
        <DropdownItem
          icon={<UserRound />}
          onSelect={() => navigate(routePaths.client.profile)}
        >
          {t('client:items.profile')}
        </DropdownItem>
        <DropdownItem
          icon={<CreditCard />}
          onSelect={() => navigate(routePaths.client.subscription)}
        >
          {t('client:items.subscription')}
        </DropdownItem>
        <DropdownSeparator />
        <DropdownItem icon={<LogOut />} onSelect={() => { void handleLogout() }}>
          {t('client:logout')}
        </DropdownItem>
      </DropdownMenu>
    </Dropdown>
  )
}
