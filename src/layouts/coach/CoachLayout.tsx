import { Outlet } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { CoachSidebar } from './components/CoachSidebar'
import { CoachTopbar } from './components/CoachTopbar'
import { MobileCoachNavigation } from './components/MobileCoachNavigation'
import { useCoachSidebar } from './hooks/useCoachSidebar'

/** Shared coach shell: navigation chrome around the existing routed content. */
export function CoachLayout() {
  const { t } = useTranslation()
  const { collapsed, toggleCollapsed, mobileOpen, openMobile, closeMobile } = useCoachSidebar()

  return (
    <div className="flex min-h-screen bg-brand-background text-brand-text">
      <a
        href="#main-content"
        className="sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:not-sr-only focus:rounded-md focus:bg-brand-primary focus:px-4 focus:py-2 focus:text-label focus:font-semibold focus:text-brand-text focus:shadow-focus focus:outline-none"
      >
        {t('coach:skipToContent')}
      </a>

      <CoachSidebar collapsed={collapsed} onToggle={toggleCollapsed} />

      <div className="flex min-w-0 flex-1 flex-col">
        <CoachTopbar onOpenMobileNav={openMobile} mobileNavOpen={mobileOpen} />
        <main
          id="main-content"
          className="min-w-0 flex-1 px-4 py-8 text-start sm:px-6 lg:px-8"
        >
          <Outlet />
        </main>
      </div>

      <MobileCoachNavigation open={mobileOpen} onClose={closeMobile} />
    </div>
  )
}
