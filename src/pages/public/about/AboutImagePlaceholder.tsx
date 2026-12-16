import { useTranslation } from 'react-i18next'
import type { AboutImageReservation } from './aboutContent.types'

const aspectClasses = {
  portrait: 'aspect-[4/5] min-h-80',
  story: 'aspect-[3/4] min-h-80',
  landscape: 'aspect-[4/3] min-h-56',
} as const

interface AboutImagePlaceholderProps {
  readonly reservation: AboutImageReservation
  readonly className?: string
}

function PlaceholderArtwork({ variant }: { variant: AboutImageReservation['variant'] }) {
  switch (variant) {
    case 'hero':
      return (
        <>
          <div className="absolute inset-y-0 start-0 w-1 bg-brand-primary" />
          <div className="absolute inset-y-0 start-10 w-px bg-brand-border-subtle" />
          <div className="absolute inset-y-0 start-16 w-px bg-brand-border-subtle opacity-60" />
          <div className="absolute -end-10 -top-10 size-48 rotate-45 border border-brand-border-subtle sm:size-64" />
          <div className="absolute -end-12 bottom-10 size-56 rounded-full border border-brand-border-subtle opacity-70 sm:size-72" />
          <div className="absolute end-0 top-0 h-px w-2/3 bg-brand-border-subtle" />
          <div className="absolute bottom-0 start-0 h-px w-1/2 bg-brand-border-subtle" />
        </>
      )
    case 'story':
      return (
        <>
          <div className="absolute inset-y-0 start-0 w-px bg-brand-border-subtle" />
          <div className="absolute inset-y-0 start-8 w-px bg-brand-border-subtle opacity-60" />
          <div className="absolute end-0 top-0 h-1 w-1/3 bg-brand-primary" />
          <div className="absolute -end-16 top-1/3 size-64 rounded-full border border-brand-border-subtle" />
          <div className="absolute end-8 top-1/3 size-40 rounded-full border border-brand-border-subtle opacity-70" />
          <div className="absolute bottom-16 start-8 h-px w-1/2 bg-brand-border-subtle" />
          <div className="absolute bottom-10 start-8 h-px w-1/3 bg-brand-primary" />
        </>
      )
    case 'philosophy':
      return (
        <>
          <div className="absolute -end-20 -top-20 size-64 rounded-full border border-brand-border-subtle" />
          <div className="absolute end-8 top-8 size-32 rounded-full border border-brand-border-subtle opacity-70" />
          <div className="absolute inset-x-8 top-1/2 space-y-3">
            <div className="h-px w-full bg-brand-border-subtle" />
            <div className="h-px w-4/5 bg-brand-border-subtle" />
            <div className="h-1 w-1/2 bg-brand-primary" />
            <div className="h-px w-2/3 bg-brand-border-subtle" />
          </div>
          <div className="absolute bottom-0 start-0 h-1/3 w-px bg-brand-border-subtle" />
        </>
      )
    case 'online':
      return (
        <>
          <div className="absolute -end-10 top-1/2 size-64 -translate-y-1/2 rounded-full border border-brand-border-subtle" />
          <div className="absolute end-8 top-1/2 size-44 -translate-y-1/2 rounded-full border border-brand-border-subtle opacity-80" />
          <div className="absolute end-24 top-1/2 size-20 -translate-y-1/2 rounded-full border border-brand-primary opacity-60" />
          <div className="absolute inset-y-0 start-8 w-px bg-brand-border-subtle" />
          <div className="absolute bottom-10 start-8 h-px w-1/3 bg-brand-border-subtle" />
          <div className="absolute start-8 top-1/2 size-2 -translate-y-1/2 rounded-full bg-brand-primary" />
          <div className="absolute start-24 top-1/3 size-1.5 rounded-full bg-brand-text-muted" />
          <div className="absolute start-16 bottom-1/3 size-1.5 rounded-full bg-brand-text-muted" />
        </>
      )
    case 'offline':
      return (
        <>
          <div className="absolute inset-8 rounded-sm border border-brand-border-subtle" />
          <div className="absolute inset-y-0 start-1/2 w-px bg-brand-border-subtle" />
          <div className="absolute inset-x-0 top-1/2 h-px bg-brand-border-subtle" />
          <div className="absolute start-1/2 top-1/2 size-24 -translate-x-1/2 -translate-y-1/2 rounded-full border border-brand-primary opacity-70" />
          <div className="absolute start-1/2 top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-primary" />
          <div className="absolute start-8 top-8 h-1 w-16 bg-brand-primary" />
          <div className="absolute end-8 bottom-8 h-px w-16 bg-brand-border-subtle" />
        </>
      )
    default:
      return null
  }
}

/**
 * Reserved media area for official Shihab Shaaban photography.
 *
 * The figure, aspect ratio, border, minimum height, and caption are the stable
 * contract. When a real asset is supplied, add a verified alt string to the
 * reservation, then replace only the inner composition with an <img> that
 * fills this figure, for example:
 *
 *   <img
 *     src={reservation.assetPath}
 *     alt={t(reservation.altKey)}
 *     loading={reservation.variant === 'hero' ? 'eager' : 'lazy'}
 *     decoding="async"
 *     className={`absolute inset-0 size-full object-cover ${reservation.objectPosition}`}
 *   />
 *
 * The assetPath is intentionally not used as a live src until the file exists.
 */
export function AboutImagePlaceholder({
  reservation,
  className = '',
}: AboutImagePlaceholderProps) {
  const { t } = useTranslation('public')

  return (
    <figure
      className={`relative overflow-hidden rounded-card border border-brand-border bg-brand-background-elevated ${aspectClasses[reservation.aspect]} ${className}`}
    >
      <div aria-hidden="true" className="absolute inset-0">
        <div className="absolute -end-20 -top-20 size-64 rounded-full bg-brand-primary-subtle blur-3xl" />
        <PlaceholderArtwork variant={reservation.variant} />
      </div>

      <div className="absolute inset-0 z-10 flex flex-col justify-between p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <span className="text-overline font-bold uppercase tracking-[0.14em] text-brand-text-secondary">
            {t(reservation.labelKey)}
          </span>
          <span className="rounded-full border border-brand-border bg-brand-background/70 px-3 py-1 text-overline uppercase tracking-[0.12em] text-brand-text-muted backdrop-blur-sm">
            {t('about.media.badge')}
          </span>
        </div>

        <div className="my-auto flex flex-col items-center gap-4 py-8 text-center">
          <span
            aria-hidden="true"
            className={`select-none font-sans font-extrabold tracking-[0.2em] text-brand-surface-elevated ${
              reservation.variant === 'hero' ? 'text-display' : 'text-h1'
            }`}
          >
            SS
          </span>
          <span className="max-w-[17rem] text-body-small text-brand-text-muted">
            {t(reservation.noteKey)}
          </span>
        </div>

        <div className="flex items-center gap-3 text-overline uppercase tracking-[0.14em] text-brand-text-muted">
          <span aria-hidden="true" className="h-px flex-1 bg-brand-border-subtle" />
          <span>{t('brand:name')}</span>
        </div>
      </div>
    </figure>
  )
}
