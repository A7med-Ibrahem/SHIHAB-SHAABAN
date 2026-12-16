import type { ReactNode } from 'react'
import { cx } from '../shared/cx'

export interface EmptyStateProps {
  readonly title: string
  readonly description?: string
  readonly icon?: ReactNode
  readonly action?: ReactNode
  readonly className?: string
}

/** Generic empty collection state. Labels and actions are supplied by callers. */
export function EmptyState({ title, description, icon, action, className }: EmptyStateProps) {
  return (
    <div
      className={cx(
        'flex min-h-56 flex-col items-center justify-center rounded-card border border-dashed border-brand-border bg-brand-background-elevated px-6 py-10 text-center',
        className,
      )}
    >
      {icon && (
        <span className="mb-4 inline-flex size-12 items-center justify-center rounded-full border border-brand-border bg-brand-surface text-brand-text-secondary">
          <span aria-hidden="true" className="inline-flex size-6 items-center justify-center">
            {icon}
          </span>
        </span>
      )}
      <h3 className="text-h4 text-brand-text">{title}</h3>
      {description && (
        <p className="mt-2 max-w-md text-body-small text-brand-text-secondary">{description}</p>
      )}
      {action && <div className="mt-5 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  )
}
