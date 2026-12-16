import { Outlet } from 'react-router-dom'
import { PublicFooter } from '@/components/common/public/PublicFooter'
import { PublicNavbar } from '@/components/common/public/PublicNavbar'

/** Shared public shell: navigation, routed content, and footer. */
export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-brand-background text-brand-text">
      <PublicNavbar />
      <main
        id="main-content"
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 text-start sm:px-6 sm:py-12 lg:px-8"
      >
        <Outlet />
      </main>
      <PublicFooter />
    </div>
  )
}
