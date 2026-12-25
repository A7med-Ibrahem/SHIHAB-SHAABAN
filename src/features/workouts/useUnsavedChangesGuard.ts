import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

/**
 * Router-level unsaved-changes blocker for apps using `<Routes>` (not a data router,
 * where react-router's `useBlocker` is unavailable).
 * Intercepts internal anchor navigation, browser back/forward, and page unload,
 * delegating the decision to `onAttemptLeave(continueNavigation)`.
 */
export function useUnsavedChangesGuard(
  active: boolean,
  onAttemptLeave: (continueNavigation: () => void) => void,
) {
  const location = useLocation()
  const navigate = useNavigate()
  const callbackRef = useRef(onAttemptLeave)
  const currentRef = useRef(`${location.pathname}${location.search}${location.hash}`)

  useEffect(() => {
    callbackRef.current = onAttemptLeave
  }, [onAttemptLeave])

  useEffect(() => {
    currentRef.current = `${location.pathname}${location.search}${location.hash}`
  }, [location])

  useEffect(() => {
    if (!active) return

    function handleBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault()
      event.returnValue = ''
    }

    function handleDocumentClick(event: MouseEvent) {
      if (
        event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
      ) return
      const anchor = (event.target as Element | null)?.closest?.('a[href]')
      if (!anchor) return
      const target = new URL(anchor.getAttribute('href') ?? '', window.location.origin)
      if (target.origin !== window.location.origin) return
      const next = `${target.pathname}${target.search}${target.hash}`
      if (next === currentRef.current) return
      event.preventDefault()
      event.stopPropagation()
      callbackRef.current(() => navigate(next))
    }

    function handlePopState() {
      const next = `${window.location.pathname}${window.location.search}${window.location.hash}`
      if (next === currentRef.current) return
      // Put the current entry back so the URL stays put while the user decides.
      navigate(currentRef.current, { replace: true })
      callbackRef.current(() => navigate(next))
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    document.addEventListener('click', handleDocumentClick, true)
    window.addEventListener('popstate', handlePopState)
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
      document.removeEventListener('click', handleDocumentClick, true)
      window.removeEventListener('popstate', handlePopState)
    }
  }, [active, navigate])
}
