import { forwardRef, useEffect, useId, useRef, type InputHTMLAttributes } from 'react'
import { cx } from '../shared/cx'

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  readonly label: string
  readonly description?: string
  readonly indeterminate?: boolean
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, description, indeterminate = false, id, disabled, className, ...props },
  ref,
) {
  const generatedId = useId()
  const checkboxId = id ?? generatedId
  const descriptionId = `${checkboxId}-description`
  const innerRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (innerRef.current) {
      innerRef.current.indeterminate = indeterminate
    }
  }, [indeterminate])

  function assignRef(node: HTMLInputElement | null): void {
    innerRef.current = node
    if (typeof ref === 'function') {
      ref(node)
    } else if (ref) {
      ref.current = node
    }
  }

  return (
    <div className={cx('flex items-start gap-3 text-start', className)}>
      <input
        {...props}
        ref={assignRef}
        id={checkboxId}
        type="checkbox"
        disabled={disabled}
        aria-describedby={description ? descriptionId : undefined}
        className="mt-0.5 size-4 shrink-0 cursor-pointer accent-brand-primary disabled:cursor-not-allowed disabled:opacity-60"
      />
      <div className="min-w-0">
        <label
          htmlFor={checkboxId}
          className={cx(
            'block cursor-pointer text-body-small font-medium text-brand-text',
            disabled && 'cursor-not-allowed opacity-60',
          )}
        >
          {label}
        </label>
        {description && (
          <p id={descriptionId} className="mt-1 text-caption text-brand-text-secondary">
            {description}
          </p>
        )}
      </div>
    </div>
  )
})
