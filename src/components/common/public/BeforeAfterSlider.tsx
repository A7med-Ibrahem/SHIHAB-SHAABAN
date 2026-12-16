import {
  useCallback,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'
import { MoveHorizontal } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { MediaArtworkLayer } from './MediaFrame'
import type { MediaArtwork } from '@/types/media'

export interface ComparisonImage {
  readonly src: string | null
  readonly alt: string
  readonly note?: string
}

interface BeforeAfterSliderProps {
  readonly before: ComparisonImage
  readonly after: ComparisonImage
  readonly beforeArtwork?: MediaArtwork
  readonly afterArtwork?: MediaArtwork
  readonly className?: string
}

const clampPosition = (value: number): number => Math.min(100, Math.max(0, value))

function ComparisonPanel({
  image,
  artwork,
}: {
  readonly image: ComparisonImage
  readonly artwork: MediaArtwork
}) {
  if (image.src) {
    return (
      <img
        src={image.src}
        alt={image.alt}
        loading="lazy"
        decoding="async"
        draggable={false}
        className="absolute inset-0 size-full object-cover"
      />
    )
  }

  return (
    <div role="img" aria-label={image.alt} className="absolute inset-0 bg-brand-background-elevated">
      <div aria-hidden="true" className="absolute inset-0">
        <div className="absolute -end-16 -top-16 size-48 rounded-full bg-brand-primary-subtle blur-3xl" />
        <MediaArtworkLayer artwork={artwork} />
      </div>
      <div aria-hidden="true" className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-6 text-center">
        <span className="select-none font-sans text-h1 font-extrabold tracking-[0.2em] text-brand-surface-elevated">
          SS
        </span>
        {image.note && (
          <span className="max-w-[15rem] text-caption text-brand-text-muted">{image.note}</span>
        )}
      </div>
    </div>
  )
}

/**
 * Accessible before/after comparison.
 *
 * - Mouse, pen, and touch drag anywhere on the image surface.
 * - `touch-action: pan-y` keeps vertical page scrolling natural while
 *   horizontal gestures move the divider.
 * - The handle is a keyboard slider (arrow keys, Home, End).
 * - The whole widget opts out of gallery drag via `data-no-drag`.
 */
export function BeforeAfterSlider({
  before,
  after,
  beforeArtwork = 'lines',
  afterArtwork = 'rings',
  className = '',
}: BeforeAfterSliderProps) {
  const { t } = useTranslation('pages')
  const containerRef = useRef<HTMLDivElement>(null)
  const handleRef = useRef<HTMLDivElement>(null)
  const pointerIdRef = useRef<number | null>(null)
  const hintId = useId()
  const [position, setPosition] = useState(50)
  const [isDragging, setIsDragging] = useState(false)

  const updateFromClientX = useCallback((clientX: number) => {
    const container = containerRef.current
    if (!container) return
    const rect = container.getBoundingClientRect()
    if (rect.width === 0) return
    setPosition(clampPosition(((clientX - rect.left) / rect.width) * 100))
  }, [])

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    const container = containerRef.current
    if (!container) return

    pointerIdRef.current = event.pointerId
    container.setPointerCapture(event.pointerId)
    setIsDragging(true)
    updateFromClientX(event.clientX)

    if (event.pointerType === 'mouse') {
      handleRef.current?.focus({ preventScroll: true })
    }
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (pointerIdRef.current !== event.pointerId) return
    updateFromClientX(event.clientX)
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    const container = containerRef.current
    if (container?.hasPointerCapture(event.pointerId)) {
      container.releasePointerCapture(event.pointerId)
    }
    pointerIdRef.current = null
    setIsDragging(false)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = event.shiftKey ? 10 : 2

    switch (event.key) {
      case 'ArrowLeft':
        event.preventDefault()
        setPosition((value) => clampPosition(value - step))
        break
      case 'ArrowRight':
        event.preventDefault()
        setPosition((value) => clampPosition(value + step))
        break
      case 'Home':
        event.preventDefault()
        setPosition(0)
        break
      case 'End':
        event.preventDefault()
        setPosition(100)
        break
      default:
        break
    }
  }

  const roundedPosition = Math.round(position)

  return (
    <div className={className}>
      <div
        ref={containerRef}
        data-no-drag
        role="group"
        aria-label={t('shared.beforeAfter.sliderLabel')}
        className={`relative aspect-[4/5] w-full select-none overflow-hidden rounded-card border bg-brand-background-elevated sm:aspect-[3/4] ${
          isDragging ? 'cursor-grabbing border-brand-primary' : 'border-brand-border'
        }`}
        style={{ touchAction: 'pan-y' }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={() => {
          pointerIdRef.current = null
          setIsDragging(false)
        }}
        onDragStart={(event) => event.preventDefault()}
      >
        <div className="absolute inset-0">
          <ComparisonPanel image={after} artwork={afterArtwork} />
        </div>

        <div
          className="absolute inset-0"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <ComparisonPanel image={before} artwork={beforeArtwork} />
        </div>

        <span className="pointer-events-none absolute left-3 top-3 z-20 rounded-full border border-brand-border bg-brand-background/80 px-3 py-1 text-overline font-bold uppercase tracking-[0.12em] text-brand-text backdrop-blur-sm">
          {t('shared.beforeAfter.before')}
        </span>
        <span className="pointer-events-none absolute right-3 top-3 z-20 rounded-full border border-brand-border bg-brand-background/80 px-3 py-1 text-overline font-bold uppercase tracking-[0.12em] text-brand-text backdrop-blur-sm">
          {t('shared.beforeAfter.after')}
        </span>

        <div
          className="pointer-events-none absolute inset-y-0 z-20 w-px bg-brand-text/80"
          style={{ left: `${position}%` }}
        >
          <div
            ref={handleRef}
            role="slider"
            tabIndex={0}
            aria-label={t('shared.beforeAfter.dividerLabel')}
            aria-describedby={hintId}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={roundedPosition}
            aria-valuetext={t('shared.beforeAfter.valueText', { value: roundedPosition })}
            onKeyDown={handleKeyDown}
            className="pointer-events-auto absolute left-1/2 top-1/2 flex size-11 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded-full border border-brand-border-strong bg-brand-background text-brand-text shadow-card transition-colors duration-150 motion-reduce:transition-none focus-visible:shadow-focus focus-visible:outline-none"
          >
            <MoveHorizontal aria-hidden="true" className="size-5" />
          </div>
        </div>
      </div>

      <p id={hintId} className="mt-3 text-caption text-brand-text-muted">
        {t('shared.beforeAfter.dragHint')}
      </p>
    </div>
  )
}
