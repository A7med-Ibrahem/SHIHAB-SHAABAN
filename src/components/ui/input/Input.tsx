import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react'
import { cx } from '../shared/cx'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  readonly label: string
  readonly helperText?: string
  readonly error?: string
  readonly leadingAccessory?: ReactNode
  readonly trailingAccessory?: ReactNode
}

const controlClasses =
  'h-10 w-full rounded-md border bg-brand-background-elevated px-3 text-body text-brand-text placeholder:text-brand-text-muted transition-colors duration-150 motion-reduce:transition-none focus-visible:shadow-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60'

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    helperText,
    error,
    leadingAccessory,
    trailingAccessory,
    id,
    required,
    className,
    ...props
  },
  ref,
) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const helperId = `${inputId}-helper`
  const errorId = `${inputId}-error`
  const hasError = Boolean(error)
  const descriptionIds = [helperText ? helperId : null, hasError ? errorId : null]
    .filter(Boolean)
    .join(' ')

  return (
    <div className="w-full text-start">
      <label htmlFor={inputId} className="mb-2 block text-label font-semibold text-brand-text">
        {label}
        {required && (
          <span aria-hidden="true" className="ms-1 text-brand-primary">
            *
          </span>
        )}
      </label>

      <div className="relative">
        {leadingAccessory && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute start-3 top-1/2 inline-flex -translate-y-1/2 text-brand-text-muted"
          >
            {leadingAccessory}
          </span>
        )}

        <input
          {...props}
          ref={ref}
          id={inputId}
          required={required}
          aria-invalid={hasError || undefined}
          aria-describedby={descriptionIds || undefined}
          className={cx(
            controlClasses,
            hasError ? 'border-error' : 'border-brand-border hover:border-brand-border-strong',
            hasError && 'focus-visible:shadow-focus',
            Boolean(leadingAccessory) && 'ps-10',
            Boolean(trailingAccessory) && 'pe-10',
            className,
          )}
        />

        {trailingAccessory && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute end-3 top-1/2 inline-flex -translate-y-1/2 text-brand-text-muted"
          >
            {trailingAccessory}
          </span>
        )}
      </div>

      {helperText && !hasError && (
        <p id={helperId} className="mt-2 text-caption text-brand-text-secondary">
          {helperText}
        </p>
      )}
      {hasError && (
        <p id={errorId} className="mt-2 text-caption text-error-text">
          {error}
        </p>
      )}
    </div>
  )
})
