import { forwardRef, useId, type SelectHTMLAttributes } from 'react'
import { ChevronDown } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cx } from '../shared/cx'

export interface SelectOption {
  readonly value: string
  readonly label: string
  readonly disabled?: boolean
}

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children'> {
  readonly label: string
  readonly options: readonly SelectOption[]
  readonly placeholder?: string
  readonly helperText?: string
  readonly error?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  {
    label,
    options,
    placeholder,
    helperText,
    error,
    id,
    required,
    value,
    defaultValue,
    className,
    ...props
  },
  ref,
) {
  const { t } = useTranslation('common')
  const generatedId = useId()
  const selectId = id ?? generatedId
  const helperId = `${selectId}-helper`
  const errorId = `${selectId}-error`
  const hasError = Boolean(error)
  const descriptionIds = [helperText ? helperId : null, hasError ? errorId : null]
    .filter(Boolean)
    .join(' ')

  return (
    <div className="w-full text-start">
      <label htmlFor={selectId} className="mb-2 block text-label font-semibold text-brand-text">
        {label}
        {required && (
          <span aria-hidden="true" className="ms-1 text-brand-primary">
            *
          </span>
        )}
      </label>

      <div className="relative">
        <select
          {...props}
          ref={ref}
          id={selectId}
          value={value}
          defaultValue={value === undefined ? defaultValue ?? '' : undefined}
          required={required}
          aria-invalid={hasError || undefined}
          aria-describedby={descriptionIds || undefined}
          className={cx(
            'h-10 w-full appearance-none rounded-md border bg-brand-background-elevated px-3 pe-10 text-body text-brand-text transition-colors duration-150 motion-reduce:transition-none focus-visible:shadow-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60',
            hasError ? 'border-error' : 'border-brand-border hover:border-brand-border-strong',
            className,
          )}
        >
          <option value="" disabled>
            {placeholder ?? t('selectOption')}
          </option>
          {options.map((option) => (
            <option key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </option>
          ))}
        </select>

        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-brand-text-muted"
        />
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
