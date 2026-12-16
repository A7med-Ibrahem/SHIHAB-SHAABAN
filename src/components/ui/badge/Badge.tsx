import type { HTMLAttributes, ReactNode } from 'react'
import { cx } from '../shared/cx'

export type BadgeVariant = 'neutral' | 'success' | 'warning' | 'error' | 'info' | 'brand'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  readonly variant?: BadgeVariant
  readonly children: ReactNode
}

const variantClasses: Record<BadgeVariant, string> = {
  neutral: 'border-brand-border bg-brand-surface-muted text-brand-text-secondary',
  success: 'border-success-border bg-success-background text-success-text',
  warning: 'border-warning-border bg-warning-background text-warning-text',
  error: 'border-error-border bg-error-background text-error-text',
  info: 'border-info-border bg-info-background text-info-text',
  brand: 'border-brand-primary-subtle bg-brand-primary-subtle text-brand-text',
}

/** Status presentation only; business status labels are supplied by callers. */
export function Badge({ variant = 'neutral', className, children, ...props }: BadgeProps) {
  return (
    <span
      {...props}
      className={cx(
        'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-caption font-semibold text-start',
        variantClasses[variant],
        className,
      )}
    >
      {children}
    </span>
  )
}
