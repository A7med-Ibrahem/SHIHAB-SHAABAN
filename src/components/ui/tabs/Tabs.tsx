import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { getDirection, normalizeLocale } from '@/i18n/locale'
import { cx } from '../shared/cx'

export interface TabItem {
  readonly value: string
  readonly label: string
  readonly content: ReactNode
  readonly disabled?: boolean
}

export interface TabsProps {
  readonly items: readonly TabItem[]
  /** Accessible name for the tab list. */
  readonly label: string
  readonly value?: string
  readonly defaultValue?: string
  readonly onValueChange?: (value: string) => void
  readonly className?: string
}

/** Horizontal tabs with roving tabindex and direction-aware arrow navigation. */
export function Tabs({
  items,
  label,
  value,
  defaultValue,
  onValueChange,
  className,
}: TabsProps) {
  const { i18n } = useTranslation()
  const baseId = useId()
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const firstEnabled = items.find((item) => !item.disabled)
  const [internalValue, setInternalValue] = useState(defaultValue ?? firstEnabled?.value ?? '')
  const selectedValue = value ?? internalValue
  const activeItem =
    items.find((item) => item.value === selectedValue && !item.disabled) ?? firstEnabled
  const activeIndex = activeItem ? items.findIndex((item) => item.value === activeItem.value) : -1
  const isRtl = getDirection(normalizeLocale(i18n.resolvedLanguage ?? i18n.language)) === 'rtl'

  function select(nextValue: string): void {
    if (value === undefined) {
      setInternalValue(nextValue)
    }
    onValueChange?.(nextValue)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number): void {
    const enabled = items
      .map((item, itemIndex) => ({ item, itemIndex }))
      .filter(({ item }) => !item.disabled)

    if (enabled.length === 0) return

    const currentPosition = enabled.findIndex(({ itemIndex }) => itemIndex === index)
    let targetPosition: number | undefined

    if (event.key === 'Home') {
      targetPosition = 0
    } else if (event.key === 'End') {
      targetPosition = enabled.length - 1
    } else if (event.key === (isRtl ? 'ArrowLeft' : 'ArrowRight')) {
      targetPosition = (currentPosition + 1) % enabled.length
    } else if (event.key === (isRtl ? 'ArrowRight' : 'ArrowLeft')) {
      targetPosition = (currentPosition - 1 + enabled.length) % enabled.length
    }

    if (targetPosition === undefined) return

    const target = enabled[targetPosition]
    if (!target) return

    event.preventDefault()
    select(target.item.value)
    tabRefs.current[target.itemIndex]?.focus()
  }

  return (
    <div className={cx('w-full text-start', className)}>
      <div
        role="tablist"
        aria-label={label}
        className="flex w-full gap-1 overflow-x-auto border-b border-brand-border"
      >
        {items.map((item, index) => {
          const isActive = item.value === activeItem?.value

          return (
            <button
              key={item.value}
              ref={(node) => {
                tabRefs.current[index] = node
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${index}`}
              aria-controls={`${baseId}-panel-${index}`}
              aria-selected={isActive}
              disabled={item.disabled}
              tabIndex={isActive ? 0 : -1}
              onClick={() => select(item.value)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={cx(
                'relative shrink-0 whitespace-nowrap rounded-t-md px-4 py-2 text-label font-semibold transition-colors duration-150 motion-reduce:transition-none focus-visible:shadow-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60',
                'after:absolute after:start-0 after:end-0 after:bottom-0 after:h-0.5 after:content-[""]',
                isActive
                  ? 'bg-brand-surface-muted text-brand-text after:bg-brand-primary'
                  : 'text-brand-text-secondary hover:bg-brand-surface hover:text-brand-text',
              )}
            >
              {item.label}
            </button>
          )
        })}
      </div>

      {activeItem && (
        <div
          role="tabpanel"
          id={`${baseId}-panel-${activeIndex}`}
          aria-labelledby={`${baseId}-tab-${activeIndex}`}
          tabIndex={0}
          className="mt-4 rounded-md border border-brand-border bg-brand-surface px-4 py-5 text-body-small text-brand-text focus-visible:shadow-focus focus-visible:outline-none"
        >
          {activeItem.content}
        </div>
      )}
    </div>
  )
}
