import { createPortal } from 'react-dom'
import { AlertTriangle, CircleAlert, CircleCheck, Info, X, type LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cx } from '../shared/cx'
import type { ToastRecord, ToastVariant } from './types'

interface ToastViewportProps {
  readonly toasts: readonly ToastRecord[]
  readonly onDismiss: (id: string) => void
}

interface Visual {
  readonly Icon: LucideIcon
  readonly container: string
  readonly icon: string
}

const visuals: Record<ToastVariant, Visual> = {
  success: {
    Icon: CircleCheck,
    container: 'border-success-border bg-success-background',
    icon: 'text-success',
  },
  error: {
    Icon: CircleAlert,
    container: 'border-error-border bg-error-background',
    icon: 'text-error',
  },
  warning: {
    Icon: AlertTriangle,
    container: 'border-warning-border bg-warning-background',
    icon: 'text-warning',
  },
  info: {
    Icon: Info,
    container: 'border-info-border bg-info-background',
    icon: 'text-info',
  },
}

/** Portalled viewport so toasts are never clipped by application layouts. */
export function ToastViewport({ toasts, onDismiss }: ToastViewportProps) {
  const { t } = useTranslation('common')

  if (typeof document === 'undefined') return null

  return createPortal(
    <div className="pointer-events-none fixed bottom-4 end-4 z-50 flex w-full max-w-sm flex-col gap-3 px-4 sm:px-0">
      {toasts.map((toast) => {
        const visual = visuals[toast.variant]

        return (
          <div
            key={toast.id}
            role={toast.variant === 'error' ? 'alert' : 'status'}
            aria-live={toast.variant === 'error' ? 'assertive' : 'polite'}
            aria-atomic="true"
            className={cx(
              'pointer-events-auto flex items-start gap-3 rounded-lg border p-4 text-start shadow-card',
              visual.container,
            )}
          >
            <span className={cx('mt-0.5 inline-flex size-5 shrink-0', visual.icon)}>
              <visual.Icon aria-hidden="true" className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              {toast.title && <p className="text-label font-semibold text-brand-text">{toast.title}</p>}
              <p className="mt-0.5 text-body-small text-brand-text">{toast.message}</p>
            </div>
            <button
              type="button"
              aria-label={t('dismiss')}
              onClick={() => onDismiss(toast.id)}
              className="rounded-md p-1 text-brand-text-secondary transition-colors duration-150 motion-reduce:transition-none hover:bg-brand-surface hover:text-brand-text focus-visible:shadow-focus focus-visible:outline-none"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </div>
        )
      })}
    </div>,
    document.body,
  )
}
