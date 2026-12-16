import { useCallback, useState } from 'react'

/** UI-only state for the mobile More dialog; no business state lives here. */
export function useClientNavigation() {
  const [moreOpen, setMoreOpen] = useState(false)

  const openMore = useCallback(() => setMoreOpen(true), [])
  const closeMore = useCallback(() => setMoreOpen(false), [])

  return { moreOpen, openMore, closeMore } as const
}
