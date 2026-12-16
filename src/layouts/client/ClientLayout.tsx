import { Outlet } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ClientBottomNavigation } from './components/ClientBottomNavigation'
import { ClientSidebar } from './components/ClientSidebar'
import { ClientTopbar } from './components/ClientTopbar'
import { MobileClientNavigation } from './components/MobileClientNavigation'
import { useClientNavigation } from './hooks/useClientNavigation'

/** Mobile-first client shell: skip link, topbar, routed content, bottom nav, More dialog. */
export function ClientLayout() {
  const { t } = useTranslation()
  const { moreOpen, openMore, closeMore } = useClientNavigation()

  return (
    <div className="flex min-h-screen bg-brand-background text-brand-text">
      <a
        href="#main-content"
        className="sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:not-sr-only focus:rounded-md focus:bg-brand-primary focus:px-4 focus:py-2 focus:text-label focus:font-semibold focus:text-brand-text focus:shadow-focus focus:outline-none"
      >
        {t('client:skipToContent')}
      </a>

      <ClientSidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <ClientTopbar />
        <main
          id="main-content"
          className="min-w-0 flex-1 px-4 pb-28 pt-8 text-start sm:px-6 lg:px-8 lg:pb-10"
        >
          <Outlet />
        </main>
      </div>

      <ClientBottomNavigation onOpenMore={openMore} moreOpen={moreOpen} />
      <MobileClientNavigation open={moreOpen} onClose={closeMore} />
    </div>
  )
}
