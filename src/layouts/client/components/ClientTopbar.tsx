import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router-dom'
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher'
import { resolveClientRoute } from '../clientNavigation'
import { ClientProfileMenu } from './ClientProfileMenu'

/** Route-aware title, section label, language switcher, and client profile menu. */
export function ClientTopbar() {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const route = resolveClientRoute(pathname)

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b border-brand-border-subtle bg-brand-background px-4 sm:gap-3 sm:px-6 lg:px-8">
      <div className="min-w-0 flex-1">
        <p className="truncate text-overline uppercase tracking-[0.12em] text-brand-text-muted">
          <span className="sr-only">{t('client:currentSection')}: </span>
          {t(route.groupLabelKey)}
        </p>
        <h1 className="truncate text-h4 text-brand-text">{t(route.titleKey)}</h1>
      </div>

      <LanguageSwitcher />
      <ClientProfileMenu />
    </header>
  )
}
