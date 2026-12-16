import { useTranslation } from 'react-i18next'
import { cx } from '../shared/cx'

export type SpinnerSize = 'sm' | 'md' | 'lg'

export interface SpinnerProps {
  readonly size?: SpinnerSize
  /** Used as the accessible status text for standalone spinners. */
  readonly label?: string
  /** Set when an adjacent element already announces the loading state. */
  readonly decorative?: boolean
  readonly className?: string
}

const sizeClasses: Record<SpinnerSize, string> = {
  sm: 'size-4 border-2',
  md: 'size-6 border-2',
  lg: 'size-10 border-2',
}

/**
 * Token-based loading indicator. Animation stops under reduced-motion while the
 * accessible loading text remains available.
 */
export function Spinner({
  size = 'md',
  label,
  decorative = false,
  className,
}: SpinnerProps) {
  const { t } = useTranslation('common')

  if (decorative) {
    return (
      <span
        aria-hidden="true"
        className={cx(
          'inline-block shrink-0 animate-spin rounded-full border-brand-border-strong border-t-brand-primary motion-reduce:animate-none',
          sizeClasses[size],
          className,
        )}
      />
    )
  }

  return (
    <span role="status" className="inline-flex items-center gap-2 text-brand-text-secondary">
      <span
        aria-hidden="true"
        className={cx(
          'inline-block shrink-0 animate-spin rounded-full border-brand-border-strong border-t-brand-primary motion-reduce:animate-none',
          sizeClasses[size],
          className,
        )}
      />
      <span className="sr-only">{label ?? t('loading')}</span>
    </span>
  )
}
