import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cx } from '../shared/cx'
import { Spinner } from '../spinner/Spinner'

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: ButtonVariant
  readonly size?: ButtonSize
  readonly loading?: boolean
  readonly fullWidth?: boolean
  readonly leadingIcon?: ReactNode
  readonly trailingIcon?: ReactNode
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'border border-transparent bg-brand-primary text-brand-text hover:bg-brand-primary-hover active:bg-brand-primary-active',
  secondary:
    'border border-brand-border-strong bg-brand-surface-elevated text-brand-text hover:border-brand-border hover:bg-brand-surface',
  outline:
    'border border-brand-border-strong bg-transparent text-brand-text hover:border-brand-border hover:bg-brand-surface-muted',
  ghost:
    'border border-transparent bg-transparent text-brand-text-secondary hover:bg-brand-surface-muted hover:text-brand-text',
  danger:
    'border border-error-border bg-error-background text-error-text hover:border-error hover:text-error',
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-9 gap-1.5 px-3 text-caption',
  md: 'h-10 gap-2 px-4 text-label',
  lg: 'h-12 gap-2 px-5 text-body-small',
}

const iconSizeClasses: Record<ButtonSize, string> = {
  sm: 'size-4',
  md: 'size-4',
  lg: 'size-5',
}

/** Defaults to type="button" so buttons never submit a form accidentally. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    fullWidth = false,
    leadingIcon,
    trailingIcon,
    disabled,
    type = 'button',
    className,
    children,
    ...props
  },
  ref,
) {
  const { t } = useTranslation('common')
  const isDisabled = disabled || loading

  return (
    <button
      {...props}
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={cx(
        'inline-flex shrink-0 items-center justify-center rounded-md font-semibold transition-colors duration-150 motion-reduce:transition-none focus-visible:shadow-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60',
        variantClasses[variant],
        sizeClasses[size],
        fullWidth && 'w-full',
        className,
      )}
    >
      {loading && <Spinner size="sm" decorative />}
      {!loading && leadingIcon && (
        <span
          aria-hidden="true"
          className={cx('inline-flex [&>svg]:size-full', iconSizeClasses[size])}
        >
          {leadingIcon}
        </span>
      )}
      <span className="min-w-0 truncate">{children}</span>
      {!loading && trailingIcon && (
        <span
          aria-hidden="true"
          className={cx('inline-flex [&>svg]:size-full', iconSizeClasses[size])}
        >
          {trailingIcon}
        </span>
      )}
      {loading && <span className="sr-only">{t('loading')}</span>}
    </button>
  )
})
