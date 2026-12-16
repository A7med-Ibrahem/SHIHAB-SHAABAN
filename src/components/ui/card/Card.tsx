import type { HTMLAttributes } from 'react'
import { cx } from '../shared/cx'

export type CardProps = HTMLAttributes<HTMLDivElement>

/** Neutral surface used by dashboards, profiles, and content sections. */
export function Card({ className, children, ...props }: CardProps) {
  return (
    <div
      {...props}
      className={cx(
        'rounded-card border border-brand-border bg-brand-surface text-start shadow-card',
        className,
      )}
    >
      {children}
    </div>
  )
}

export function CardHeader({ className, children, ...props }: CardProps) {
  return (
    <div
      {...props}
      className={cx(
        'flex flex-col gap-2 border-b border-brand-border-subtle px-5 py-4 sm:flex-row sm:items-center sm:justify-between',
        className,
      )}
    >
      {children}
    </div>
  )
}

export function CardContent({ className, children, ...props }: CardProps) {
  return (
    <div {...props} className={cx('px-5 py-5', className)}>
      {children}
    </div>
  )
}

export function CardFooter({ className, children, ...props }: CardProps) {
  return (
    <div
      {...props}
      className={cx('border-t border-brand-border-subtle px-5 py-4', className)}
    >
      {children}
    </div>
  )
}
