import { useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight, ImageOff } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Badge, EmptyState } from '@/components/ui'
import type { TransformationRecord } from '@/features/transformations/types'
import { BeforeAfterSlider, type ComparisonImage } from './BeforeAfterSlider'

interface TransformationGalleryProps {
  readonly records: readonly TransformationRecord[]
  readonly emptyTitle: string
  readonly emptyDescription: string
  readonly emptyAction?: ReactNode
}

const controlClass =
  'inline-flex size-10 items-center justify-center rounded-md border border-brand-border-strong bg-brand-background-secondary text-brand-text transition-colors duration-150 motion-reduce:transition-none hover:border-brand-border hover:bg-brand-surface-muted focus-visible:shadow-focus focus-visible:outline-none'

/**
 * Horizontal, draggable transformation gallery.
 *
 * Touch uses native horizontal scrolling with scroll snap. Mouse users can
 * drag the surface. The comparison slider inside each card opts out of gallery
 * drag with `data-no-drag`, so the two interactions never compete.
 */
export function TransformationGallery({
  records,
  emptyTitle,
  emptyDescription,
  emptyAction,
}: TransformationGalleryProps) {
  const { t, i18n } = useTranslation('pages')
  const isRtl = i18n.dir() === 'rtl'
  const scrollerRef = useRef<HTMLUListElement>(null)
  const dragRef = useRef<{
    pointerId: number
    startX: number
    startScroll: number
  } | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  if (records.length === 0) {
    return (
      <EmptyState
        icon={<ImageOff />}
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    )
  }

  const PreviousIcon = isRtl ? ChevronRight : ChevronLeft
  const NextIcon = isRtl ? ChevronLeft : ChevronRight

  function scrollByDirection(direction: -1 | 1) {
    const scroller = scrollerRef.current
    if (!scroller) return
    const amount = Math.max(240, scroller.clientWidth * 0.85)
    scroller.scrollBy({
      left: direction * (isRtl ? -amount : amount),
      behavior: 'smooth',
    })
  }

  function handlePointerDown(event: PointerEvent<HTMLUListElement>) {
    if (event.pointerType !== 'mouse' || event.button !== 0) return

    const target = event.target as HTMLElement
    if (target.closest('a, button, [data-no-drag]')) return

    const scroller = scrollerRef.current
    if (!scroller) return

    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startScroll: scroller.scrollLeft,
    }
    scroller.setPointerCapture(event.pointerId)
    setIsDragging(true)
  }

  function handlePointerMove(event: PointerEvent<HTMLUListElement>) {
    const drag = dragRef.current
    const scroller = scrollerRef.current
    if (!drag || !scroller || drag.pointerId !== event.pointerId) return
    scroller.scrollLeft = drag.startScroll - (event.clientX - drag.startX)
  }

  function endDrag(event: PointerEvent<HTMLUListElement>) {
    const scroller = scrollerRef.current
    if (scroller?.hasPointerCapture(event.pointerId)) {
      scroller.releasePointerCapture(event.pointerId)
    }
    dragRef.current = null
    setIsDragging(false)
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-caption text-brand-text-muted">{t('shared.gallery.scrollHint')}</p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollByDirection(-1)}
            aria-label={t('shared.gallery.previous')}
            className={controlClass}
          >
            <PreviousIcon aria-hidden="true" className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollByDirection(1)}
            aria-label={t('shared.gallery.next')}
            className={controlClass}
          >
            <NextIcon aria-hidden="true" className="size-5" />
          </button>
        </div>
      </div>

      <ul
        ref={scrollerRef}
        aria-label={t('shared.gallery.label')}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={() => {
          dragRef.current = null
          setIsDragging(false)
        }}
        className={`mt-4 flex snap-x snap-mandatory gap-5 overflow-x-auto overscroll-x-contain px-1 pb-4 [scrollbar-width:thin] ${
          isDragging ? 'cursor-grabbing select-none' : 'sm:cursor-grab'
        }`}
      >
        {records.map((record) => {
          const before: ComparisonImage = {
            src: record.beforeImage?.src ?? null,
            alt: record.beforeImage?.alt ?? t('shared.beforeAfter.placeholderBeforeAlt'),
            note: record.beforeImage ? undefined : t('shared.beforeAfter.placeholderNote'),
          }
          const after: ComparisonImage = {
            src: record.afterImage?.src ?? null,
            alt: record.afterImage?.alt ?? t('shared.beforeAfter.placeholderAfterAlt'),
            note: record.afterImage ? undefined : t('shared.beforeAfter.placeholderNote'),
          }

          return (
            <li
              key={record.id}
              className="w-[85vw] max-w-md shrink-0 snap-start sm:w-[25rem] lg:w-[28rem]"
            >
              <article className="h-full rounded-card border border-brand-border-subtle bg-brand-background-secondary p-3 transition-colors duration-150 motion-reduce:transition-none hover:border-brand-border-strong">
                <BeforeAfterSlider
                  before={before}
                  after={after}
                  beforeArtwork="lines"
                  afterArtwork="diagonal"
                />

                <div className="px-2 pb-2 pt-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="min-w-0 break-words text-h4 text-brand-text">
                      {record.clientLabel}
                    </h3>
                    {record.durationLabel && (
                      <Badge variant="brand">{record.durationLabel}</Badge>
                    )}
                  </div>

                  {record.description && (
                    <p className="mt-3 text-body-small text-brand-text-secondary">
                      {record.description}
                    </p>
                  )}

                  {record.dateLabel && (
                    <p className="mt-3 text-caption text-brand-text-muted">{record.dateLabel}</p>
                  )}
                </div>
              </article>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
