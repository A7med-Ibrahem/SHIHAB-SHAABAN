import { useCallback, useEffect, useRef, useState } from 'react'
import { Menu } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink } from 'react-router-dom'
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher'
import { routePaths } from '@/routes/routePaths'
import { PublicMobileMenu } from './PublicMobileMenu'
import { publicNavItems } from './publicNavigation'

const desktopLinkClass = ({ isActive }: { isActive: boolean }) =>
  [
    'inline-flex h-16 shrink-0 items-center border-b-2 px-3 text-caption font-semibold whitespace-nowrap transition-colors duration-150 motion-reduce:transition-none focus-visible:shadow-focus focus-visible:outline-none',
    isActive
      ? 'border-brand-primary text-brand-primary'
      : 'border-transparent text-brand-text-secondary hover:text-brand-text',
  ].join(' ')

const loginLinkClass =
  'inline-flex min-h-10 items-center justify-center rounded-md border border-brand-border-strong px-4 text-label font-semibold whitespace-nowrap text-brand-text transition-colors duration-150 motion-reduce:transition-none hover:border-brand-primary hover:bg-brand-primary-subtle focus-visible:shadow-focus focus-visible:outline-none'

function getScrollEdges(el: HTMLElement): { atStart: boolean; atEnd: boolean } {
  const max = el.scrollWidth - el.clientWidth
  if (max <= 1) return { atStart: true, atEnd: true }

  const sl = el.scrollLeft
  const dir = getComputedStyle(el).direction
  const isRtl = dir === 'rtl'

  if (!isRtl) {
    return { atStart: sl <= 1, atEnd: sl >= max - 1 }
  }

  // RTL: browser implementations vary.
  // Chrome/modern Firefox: 0 = start (right edge), -max = end (left edge).
  if (sl < 0) {
    const abs = Math.abs(sl)
    return { atStart: abs <= 1, atEnd: abs >= max - 1 }
  }

  // Safari/legacy: 0 = start (right edge), +max = end (left edge).
  return { atStart: sl <= 1, atEnd: sl >= max - 1 }
}

/** Public shell header with a premium horizontal scroll/drag navigation row. */
export function PublicNavbar() {
  const { t } = useTranslation('public')
  const [menuOpen, setMenuOpen] = useState(false)
  const navScrollRef = useRef<HTMLDivElement | null>(null)
  const dragState = useRef<{
    active: boolean
    pointerId: number
    startX: number
    scrollLeft: number
    dragged: boolean
  } | null>(null)
  const [canScrollStart, setCanScrollStart] = useState(false)
  const [canScrollEnd, setCanScrollEnd] = useState(false)
  const [isDragging, setIsDragging] = useState(false)

  const updateScrollState = useCallback(() => {
    const el = navScrollRef.current
    if (!el) return
    const { atStart, atEnd } = getScrollEdges(el)
    setCanScrollStart(!atStart)
    setCanScrollEnd(!atEnd)
  }, [])

  useEffect(() => {
    const el = navScrollRef.current
    if (!el) return

    updateScrollState()

    const onScroll = () => updateScrollState()
    el.addEventListener('scroll', onScroll, { passive: true })

    const ro = new ResizeObserver(() => updateScrollState())
    ro.observe(el)
    // Also observe content changes (font/lang switch can change widths)
    Array.from(el.children).forEach((child) => ro.observe(child))

    window.addEventListener('resize', updateScrollState)
    return () => {
      el.removeEventListener('scroll', onScroll)
      ro.disconnect()
      window.removeEventListener('resize', updateScrollState)
    }
  }, [updateScrollState])

  // Re-check when language/nav labels change (different widths in AR/EN).
  useEffect(() => {
    updateScrollState()
  }, [t, updateScrollState])

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    // Touch uses native swipe scrolling; mouse gets drag-to-scroll.
    if (e.pointerType !== 'mouse') return
    const el = navScrollRef.current
    if (!el) return
    dragState.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      scrollLeft: el.scrollLeft,
      dragged: false,
    }
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = navScrollRef.current
    const state = dragState.current
    if (!el || !state || !state.active) return

    const dx = e.clientX - state.startX
    if (!state.dragged && Math.abs(dx) > 6) {
      state.dragged = true
      setIsDragging(true)
      el.setPointerCapture(e.pointerId)
    }

    if (state.dragged) {
      // Drag by pointer delta; browser scrollLeft direction handles LTR/RTL.
      el.scrollLeft = state.scrollLeft - dx
      e.preventDefault()
    }
  }

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragState.current
    if (!state) return
    if (state.dragged) {
      const el = navScrollRef.current
      if (el && el.hasPointerCapture(e.pointerId)) {
        el.releasePointerCapture(e.pointerId)
      }
    }
    dragState.current = null
    // Keep "dragged" flag for the click-capture phase, then clear.
    window.setTimeout(() => setIsDragging(false), 0)
  }

  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (dragState.current?.dragged || isDragging) {
      e.preventDefault()
      e.stopPropagation()
    }
  }

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:not-sr-only focus:rounded-md focus:bg-brand-primary focus:px-4 focus:py-2 focus:text-label focus:font-semibold focus:text-brand-text focus:shadow-focus focus:outline-none"
      >
        {t('skipToContent')}
      </a>

      <header className="sticky top-0 z-40 border-b border-brand-border-subtle bg-brand-background/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-4 sm:px-6 lg:gap-4 lg:px-8">
          <Link
            to={routePaths.public.home}
            aria-label={t('homeLinkLabel')}
            className="group inline-flex shrink-0 items-center gap-3 rounded-sm text-start focus-visible:shadow-focus focus-visible:outline-none"
          >
            <span
              aria-hidden="true"
              className="inline-flex size-9 items-center justify-center rounded-sm border border-brand-border-strong bg-brand-surface text-[0.7rem] font-extrabold tracking-[0.12em] text-brand-text transition-colors duration-150 group-hover:border-brand-primary/60"
            >
              <span className="text-brand-primary">S</span>
              <span>S</span>
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-[0.82rem] font-extrabold uppercase tracking-[0.16em] text-brand-text sm:text-label">
                {t('brand:name')}
              </span>
              <span className="mt-1 hidden text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-brand-text-muted 2xl:block">
                {t('brand:descriptor')}
              </span>
            </span>
          </Link>

          {/* Scrollable desktop/tablet navigation */}
          <div className="relative hidden min-w-0 flex-1 md:block">
            <div
              aria-hidden="true"
              className={[
                'pointer-events-none absolute inset-y-0 start-0 z-10 w-8 bg-gradient-to-r from-brand-background to-transparent transition-opacity duration-200 rtl:bg-gradient-to-l',
                canScrollStart ? 'opacity-100' : 'opacity-0',
              ].join(' ')}
            />
            <div
              aria-hidden="true"
              className={[
                'pointer-events-none absolute inset-y-0 end-0 z-10 w-8 bg-gradient-to-l from-brand-background to-transparent transition-opacity duration-200 rtl:bg-gradient-to-r',
                canScrollEnd ? 'opacity-100' : 'opacity-0',
              ].join(' ')}
            />

            <div
              ref={navScrollRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={endDrag}
              onPointerLeave={endDrag}
              onPointerCancel={endDrag}
              onClickCapture={handleClickCapture}
              className={[
                'scrollbar-none overflow-x-auto overflow-y-hidden overscroll-x-contain motion-reduce:scroll-auto',
                isDragging ? 'cursor-grabbing select-none [scroll-behavior:auto]' : 'cursor-grab scroll-smooth',
              ].join(' ')}
              style={{ WebkitOverflowScrolling: 'touch' }}
            >
              <nav
                aria-label={t('mainNavLabel')}
                className="mx-auto flex h-16 w-max items-center gap-1 px-4"
              >
                {publicNavItems.map((item) => (
                  <NavLink
                    key={item.key}
                    to={item.to}
                    end={item.key === 'home'}
                    draggable={false}
                    className={desktopLinkClass}
                  >
                    {t(item.labelKey)}
                  </NavLink>
                ))}
              </nav>
            </div>
          </div>

          <div className="ms-auto flex shrink-0 items-center gap-2 sm:gap-3 md:ms-0">
            <div className="hidden items-center gap-3 md:flex">
              <LanguageSwitcher />
              <Link to={routePaths.public.login} className={loginLinkClass}>
                {t('navigation:login')}
              </Link>
            </div>

            <button
              type="button"
              aria-label={t('openMenu')}
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              aria-controls="public-mobile-menu"
              onClick={() => setMenuOpen(true)}
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-md border border-brand-border-strong bg-brand-surface-elevated text-brand-text transition-colors duration-150 motion-reduce:transition-none hover:bg-brand-surface focus-visible:shadow-focus focus-visible:outline-none md:hidden"
            >
              <Menu aria-hidden="true" className="size-5" />
            </button>
          </div>
        </div>
      </header>

      <PublicMobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  )
}
