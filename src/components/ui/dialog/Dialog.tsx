import { useEffect, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cx } from '../shared/cx'

export type DialogSize = 'sm' | 'md' | 'lg'

export interface DialogProps {
  readonly open: boolean
  readonly onClose: () => void
  readonly title: string
  readonly description?: string
  readonly children?: ReactNode
  readonly footer?: ReactNode
  readonly size?: DialogSize
  readonly closeOnBackdrop?: boolean
}

const sizeClasses: Record<DialogSize, string> = {
  sm: 'max-w-md',
  md: 'max-w-xl',
  lg: 'max-w-3xl',
}

const focusableSelector = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ')

/** Accessible modal dialog with focus trap, focus restore, and Escape support. */
export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
  closeOnBackdrop = true,
}: DialogProps) {
  const { t } = useTranslation('common')
  const titleId = useId()
  const descriptionId = useId()
  const panelRef = useRef<HTMLDivElement | null>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!open) return

    const appRoot = document.getElementById('root')
    const previousOverflow = document.body.style.overflow
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null

    document.body.style.overflow = 'hidden'
    appRoot?.setAttribute('inert', '')
    appRoot?.setAttribute('aria-hidden', 'true')

    const frame = requestAnimationFrame(() => {
      const panel = panelRef.current
      const firstFocusable = panel?.querySelector<HTMLElement>(focusableSelector)
      ;(firstFocusable ?? panel)?.focus()
    })

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        event.preventDefault()
        onCloseRef.current()
        return
      }

      if (event.key !== 'Tab') return

      const panel = panelRef.current
      if (!panel) return

      const focusable = Array.from(panel.querySelectorAll<HTMLElement>(focusableSelector))
      if (focusable.length === 0) {
        event.preventDefault()
        panel.focus()
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement

      if (!first || !last) return

      if (event.shiftKey && (active === first || !panel.contains(active))) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (active === last || !panel.contains(active))) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      appRoot?.removeAttribute('inert')
      appRoot?.removeAttribute('aria-hidden')
      previousFocusRef.current?.focus()
    }
  }, [open])

  if (!open || typeof document === 'undefined') return null

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        aria-hidden="true"
        onClick={closeOnBackdrop ? () => onCloseRef.current() : undefined}
        className="absolute inset-0 bg-brand-background opacity-80"
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className={cx(
          'relative z-10 flex max-h-[calc(100vh-2rem)] w-full flex-col overflow-y-auto rounded-modal border border-brand-border bg-brand-surface-elevated text-start shadow-modal focus-visible:outline-none',
          sizeClasses[size],
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-brand-border-subtle px-5 py-4">
          <div className="min-w-0">
            <h2 id={titleId} className="text-h4 text-brand-text">
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className="mt-1 text-body-small text-brand-text-secondary">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            aria-label={t('close')}
            onClick={() => onCloseRef.current()}
            className="rounded-md p-1 text-brand-text-secondary transition-colors duration-150 motion-reduce:transition-none hover:bg-brand-surface hover:text-brand-text focus-visible:shadow-focus focus-visible:outline-none"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>

        {children && <div className="px-5 py-5 text-body-small text-brand-text">{children}</div>}

        {footer && (
          <div className="flex flex-wrap justify-end gap-3 border-t border-brand-border-subtle px-5 py-4">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  )
}
