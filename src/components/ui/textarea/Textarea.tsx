import { forwardRef, useId, type TextareaHTMLAttributes } from 'react'
import { cx } from '../shared/cx'

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  readonly label: string
  readonly helperText?: string
  readonly error?: string
  readonly resize?: 'none' | 'vertical' | 'both'
}

const resizeClasses: Record<NonNullable<TextareaProps['resize']>, string> = {
  none: 'resize-none',
  vertical: 'resize-y',
  both: 'resize',
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  {
    label,
    helperText,
    error,
    resize = 'vertical',
    id,
    required,
    rows = 4,
    className,
    ...props
  },
  ref,
) {
  const generatedId = useId()
  const textareaId = id ?? generatedId
  const helperId = `${textareaId}-helper`
  const errorId = `${textareaId}-error`
  const hasError = Boolean(error)
  const descriptionIds = [helperText ? helperId : null, hasError ? errorId : null]
    .filter(Boolean)
    .join(' ')

  return (
    <div className="w-full text-start">
      <label htmlFor={textareaId} className="mb-2 block text-label font-semibold text-brand-text">
        {label}
        {required && (
          <span aria-hidden="true" className="ms-1 text-brand-primary">
            *
          </span>
        )}
      </label>

      <textarea
        {...props}
        ref={ref}
        id={textareaId}
        rows={rows}
        required={required}
        aria-invalid={hasError || undefined}
        aria-describedby={descriptionIds || undefined}
        className={cx(
          'w-full min-h-24 rounded-md border bg-brand-background-elevated px-3 py-2 text-body text-brand-text placeholder:text-brand-text-muted transition-colors duration-150 motion-reduce:transition-none focus-visible:shadow-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60',
          resizeClasses[resize],
          hasError ? 'border-error' : 'border-brand-border hover:border-brand-border-strong',
          className,
        )}
      />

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
