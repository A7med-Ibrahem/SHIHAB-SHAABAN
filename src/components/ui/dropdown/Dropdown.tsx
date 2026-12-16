import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from 'react'
import { cx } from '../shared/cx'
import { Button, type ButtonProps } from '../button/Button'

type FocusTarget = 'first' | 'last'

interface DropdownContextValue {
  readonly open: boolean
  readonly setOpen: (open: boolean) => void
  readonly requestFocus: (target: FocusTarget) => void
  readonly focusTrigger: () => void
}

const DropdownContext = createContext<DropdownContextValue | null>(null)

function useDropdownContext(): DropdownContextValue {
  const context = useContext(DropdownContext)
  if (!context) {
    throw new Error('Dropdown parts must be used inside <Dropdown>')
  }
  return context
}

export interface DropdownProps {
  readonly children: ReactNode
  readonly className?: string
}

/** Compound menu. Trigger and items are native buttons; refs stay inside this root. */
export function Dropdown({ children, className }: DropdownProps) {
  const [open, setOpenState] = useState(false)
  const wrapperRef = useRef<HTMLDivElement | null>(null)
  const pendingFocusRef = useRef<FocusTarget | null>(null)

  const focusTrigger = useCallback(() => {
    wrapperRef.current
      ?.querySelector<HTMLButtonElement>('[data-dropdown-trigger]')
      ?.focus()
  }, [])

  const setOpen = useCallback((nextOpen: boolean) => {
    if (!nextOpen) {
      pendingFocusRef.current = null
    }
    setOpenState(nextOpen)
  }, [])

  const requestFocus = useCallback((target: FocusTarget) => {
    pendingFocusRef.current = target
    setOpenState(true)
  }, [])

  useEffect(() => {
    if (!open || !pendingFocusRef.current) return

    const menu = wrapperRef.current?.querySelector<HTMLElement>('[role="menu"]')
    const items = Array.from(
      menu?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([disabled])') ?? [],
    )
    const target = pendingFocusRef.current === 'last' ? items[items.length - 1] : items[0]
    target?.focus()
    pendingFocusRef.current = null
  }, [open])

  useEffect(() => {
    if (!open) return

    function handlePointerDown(event: PointerEvent): void {
      if (event.target instanceof Node && wrapperRef.current?.contains(event.target)) return
      setOpen(false)
    }

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key !== 'Escape') return
      event.preventDefault()
      setOpen(false)
      focusTrigger()
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, setOpen, focusTrigger])

  const contextValue = useMemo<DropdownContextValue>(
    () => ({ open, setOpen, requestFocus, focusTrigger }),
    [open, setOpen, requestFocus, focusTrigger],
  )

  return (
    <DropdownContext.Provider value={contextValue}>
      <div ref={wrapperRef} className={cx('relative inline-flex text-start', className)}>
        {children}
      </div>
    </DropdownContext.Provider>
  )
}

export type DropdownTriggerProps = ButtonProps

export function DropdownTrigger({ onClick, onKeyDown, ...props }: DropdownTriggerProps) {
  const context = useDropdownContext()

  function handleClick(event: ReactMouseEvent<HTMLButtonElement>): void {
    onClick?.(event)
    context.setOpen(!context.open)
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>): void {
    onKeyDown?.(event)
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return

    event.preventDefault()
    context.requestFocus(event.key === 'ArrowDown' ? 'first' : 'last')
  }

  return (
    <Button
      {...props}
      data-dropdown-trigger=""
      type="button"
      aria-haspopup="menu"
      aria-expanded={context.open}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    />
  )
}

export interface DropdownMenuProps extends HTMLAttributes<HTMLDivElement> {
  readonly align?: 'start' | 'end'
}

export function DropdownMenu({ align = 'end', className, children, ...props }: DropdownMenuProps) {
  const context = useDropdownContext()
  const generatedId = useId()

  if (!context.open) return null

  function handleKeyDown(event: ReactKeyboardEvent<HTMLDivElement>): void {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return

    const items = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]:not([disabled])'),
    )
    if (items.length === 0) return

    const currentIndex = items.indexOf(document.activeElement as HTMLElement)
    let nextIndex: number

    if (event.key === 'Home') {
      nextIndex = 0
    } else if (event.key === 'End') {
      nextIndex = items.length - 1
    } else if (currentIndex === -1) {
      nextIndex = event.key === 'ArrowDown' ? 0 : items.length - 1
    } else {
      const delta = event.key === 'ArrowDown' ? 1 : -1
      nextIndex = (currentIndex + delta + items.length) % items.length
    }

    const target = items[nextIndex]
    if (!target) return

    event.preventDefault()
    target.focus()
  }

  return (
    <div
      {...props}
      id={props.id ?? generatedId}
      role="menu"
      aria-orientation="vertical"
      onKeyDown={handleKeyDown}
      className={cx(
        'absolute top-full z-40 mt-2 w-max min-w-44 max-w-xs rounded-lg border border-brand-border bg-brand-surface-elevated p-1 text-body-small text-brand-text shadow-dropdown',
        align === 'end' ? 'end-0' : 'start-0',
        className,
      )}
    >
      {children}
    </div>
  )
}

export interface DropdownItemProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onSelect'> {
  readonly icon?: ReactNode
  readonly onSelect?: () => void
}

export function DropdownItem({
  icon,
  onSelect,
  onClick,
  disabled,
  className,
  children,
  ...props
}: DropdownItemProps) {
  const context = useDropdownContext()

  return (
    <button
      {...props}
      type="button"
      role="menuitem"
      tabIndex={-1}
      disabled={disabled}
      onClick={(event) => {
        onClick?.(event)
        if (disabled) return
        onSelect?.()
        context.setOpen(false)
        context.focusTrigger()
      }}
      className={cx(
        'flex w-full items-center gap-2 rounded-md px-3 py-2 text-start text-brand-text transition-colors duration-150 motion-reduce:transition-none hover:bg-brand-surface focus-visible:bg-brand-surface focus-visible:shadow-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60',
        className,
      )}
    >
      {icon && (
        <span
          aria-hidden="true"
          className="inline-flex size-4 shrink-0 text-brand-text-secondary [&>svg]:size-full"
        >
          {icon}
        </span>
      )}
      <span className="min-w-0 truncate">{children}</span>
    </button>
  )
}

export function DropdownSeparator() {
  return <div role="separator" className="my-1 h-px bg-brand-border-subtle" />
}
