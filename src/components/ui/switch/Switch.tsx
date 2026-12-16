import { forwardRef, useId, type InputHTMLAttributes } from 'react'
import { cx } from '../shared/cx'

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  readonly label: string
  readonly description?: string
}

/**
 * Native checkbox with switch semantics. The track and thumb are drawn with
 * pseudo-elements so keyboard, label association, and disabled state stay native.
 */
export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  { label, description, id, checked, disabled, className, ...props },
  ref,
) {
  const generatedId = useId()
  const switchId = id ?? generatedId
  const descriptionId = `${switchId}-description`

  return (
    <div className={cx('flex items-start gap-3 text-start', className)}>
      <input
        {...props}
        ref={ref}
        id={switchId}
        type="checkbox"
        role="switch"
        checked={checked}
        aria-checked={checked === undefined ? undefined : checked}
        disabled={disabled}
        aria-describedby={description ? descriptionId : undefined}
        className={cx(
          'peer relative mt-0.5 h-6 w-11 shrink-0 cursor-pointer appearance-none rounded-full border border-brand-border-strong bg-brand-surface-muted transition-colors duration-150 motion-reduce:transition-none focus-visible:shadow-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60',
          'before:absolute before:start-0.5 before:top-0.5 before:size-5 before:rounded-full before:bg-brand-text before:shadow-subtle before:transition-transform before:duration-150 before:content-[""] before:motion-reduce:transition-none',
          'checked:border-brand-primary checked:bg-brand-primary checked:before:translate-x-5 rtl:checked:before:-translate-x-5',
        )}
      />
      <div className="min-w-0">
        <label
          htmlFor={switchId}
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
