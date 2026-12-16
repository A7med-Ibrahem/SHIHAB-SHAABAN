import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Avatar } from '@/components/ui'
import { useAuth } from '@/features/auth/useAuth'
import { routePaths } from '@/routes/routePaths'
import { ClientNavigation } from './ClientNavigation'

/** Lightweight desktop navigation; intentionally simpler than the coach sidebar. */
export function ClientSidebar() {
  const { t } = useTranslation()
  const { state } = useAuth()
  const user = state.status === 'authenticated' ? state.user : null
  const displayName = user?.fullName?.trim() || t('client:clientAccount')
  const brandName = t('brand:name')

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-e border-brand-border-subtle bg-brand-background-elevated lg:flex">
      <Link
        to={routePaths.client.root}
        aria-label={brandName}
        className="flex h-16 shrink-0 items-center border-b border-brand-border-subtle px-5 text-start focus-visible:shadow-focus focus-visible:outline-none"
      >
        <span className="truncate text-label font-extrabold uppercase tracking-[0.14em] text-brand-text">
          {brandName}
        </span>
      </Link>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-5">
        <ClientNavigation />
      </div>

      <div className="shrink-0 border-t border-brand-border-subtle px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar name={displayName} alt="" size="sm" />
          <div className="min-w-0">
            <p className="truncate text-caption font-semibold text-brand-text">{displayName}</p>
            <p className="truncate text-overline text-brand-text-muted">{t('client:clientRole')}</p>
          </div>
        </div>
      </div>
    </aside>
  )
}
