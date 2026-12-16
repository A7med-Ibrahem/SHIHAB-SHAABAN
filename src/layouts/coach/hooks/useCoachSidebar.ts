import { useCallback, useState } from 'react'

/** UI-only state for the collapsible desktop sidebar and mobile navigation drawer. */
export function useCoachSidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const toggleCollapsed = useCallback(() => setCollapsed((value) => !value), [])
  const openMobile = useCallback(() => setMobileOpen(true), [])
  const closeMobile = useCallback(() => setMobileOpen(false), [])

  return { collapsed, toggleCollapsed, mobileOpen, openMobile, closeMobile } as const
}
