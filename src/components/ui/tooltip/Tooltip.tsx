import { cloneElement, useId, useState, type ReactElement } from 'react'
import { cx } from '../shared/cx'

type TooltipChildProps = {
  'aria-describedby'?: string
}

export interface TooltipProps {
  readonly content: string
  /** Must be a single focusable element so keyboard users can reveal the tooltip. */
  readonly children: ReactElement<TooltipChildProps>
  readonly className?: string
}

/** Hover + focus tooltip. Critical information should never live here only. */
export function Tooltip({ content, children, className }: TooltipProps) {
  const id = useId()
  const [visible, setVisible] = useState(false)

  return (
    <span
      className={cx('relative inline-flex', className)}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      {cloneElement(children, { 'aria-describedby': id })}
      {visible && (
        <span
          id={id}
          role="tooltip"
          className="pointer-events-none absolute bottom-full left-1/2 z-40 mb-2 w-max max-w-64 -translate-x-1/2 rounded-md border border-brand-border bg-brand-surface-elevated px-3 py-2 text-body-small text-brand-text shadow-dropdown"
        >
          {content}
        </span>
      )}
    </span>
  )
}
