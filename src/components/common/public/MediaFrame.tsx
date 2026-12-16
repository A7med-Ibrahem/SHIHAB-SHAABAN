import { useTranslation } from 'react-i18next'
import type { MediaArtwork, MediaAsset, MediaAspect } from '@/types/media'

const aspectClasses: Record<MediaAspect, string> = {
  portrait: 'aspect-[4/5]',
  story: 'aspect-[3/4]',
  landscape: 'aspect-[4/3]',
  square: 'aspect-square',
  wide: 'aspect-[16/9]',
}

/** Decorative placeholder language shared by reserved frames and comparison panels. */
export function MediaArtworkLayer({ artwork }: { artwork: MediaArtwork }) {
  switch (artwork) {
    case 'lines':
      return (
        <>
          <div className="absolute inset-y-0 start-0 w-1 bg-brand-primary" />
          <div className="absolute inset-y-0 start-8 w-px bg-brand-border-subtle" />
          <div className="absolute inset-y-0 start-14 w-px bg-brand-border-subtle opacity-60" />
          <div className="absolute end-0 top-0 h-px w-2/3 bg-brand-border-subtle" />
          <div className="absolute end-10 top-10 size-32 rotate-45 border border-brand-border-subtle sm:size-44" />
          <div className="absolute end-0 bottom-0 size-40 rounded-full border border-brand-border-subtle opacity-60 sm:size-52" />
        </>
      )
    case 'rings':
      return (
        <>
          <div className="absolute -end-12 top-1/2 size-64 -translate-y-1/2 rounded-full border border-brand-border-subtle" />
          <div className="absolute end-8 top-1/2 size-44 -translate-y-1/2 rounded-full border border-brand-border-subtle opacity-80" />
          <div className="absolute end-24 top-1/2 size-20 -translate-y-1/2 rounded-full border border-brand-primary opacity-60" />
          <div className="absolute inset-y-0 start-8 w-px bg-brand-border-subtle" />
          <div className="absolute start-8 top-1/2 size-2 -translate-y-1/2 rounded-full bg-brand-primary" />
        </>
      )
    case 'grid':
      return (
        <>
          <div className="absolute inset-8 border border-brand-border-subtle" />
          <div className="absolute inset-y-8 start-1/3 w-px bg-brand-border-subtle opacity-70" />
          <div className="absolute inset-y-8 start-2/3 w-px bg-brand-border-subtle opacity-70" />
          <div className="absolute inset-x-8 top-1/3 h-px bg-brand-border-subtle opacity-70" />
          <div className="absolute inset-x-8 top-2/3 h-px bg-brand-border-subtle opacity-70" />
          <div className="absolute start-8 top-8 h-1 w-16 bg-brand-primary" />
        </>
      )
    case 'frame':
      return (
        <>
          <div className="absolute inset-6 rounded-sm border border-brand-border-subtle" />
          <div className="absolute inset-y-0 start-1/2 w-px bg-brand-border-subtle opacity-60" />
          <div className="absolute inset-x-0 top-1/2 h-px bg-brand-border-subtle opacity-60" />
          <div className="absolute start-1/2 top-1/2 size-24 -translate-x-1/2 -translate-y-1/2 rounded-full border border-brand-primary opacity-70" />
          <div className="absolute end-6 top-6 h-1 w-16 bg-brand-primary" />
        </>
      )
    case 'diagonal':
      return (
        <>
          <div className="absolute -end-16 -top-16 size-56 rotate-12 border border-brand-border-subtle" />
          <div className="absolute -end-8 top-8 size-40 rotate-12 border border-brand-border-subtle opacity-70" />
          <div className="absolute inset-y-0 start-0 w-1 bg-brand-primary" />
          <div className="absolute bottom-8 start-8 h-px w-1/2 bg-brand-border-subtle" />
          <div className="absolute bottom-14 start-8 h-1 w-1/4 bg-brand-primary" />
        </>
      )
    default:
      return null
  }
}

interface MediaFrameProps {
  readonly asset: MediaAsset
  readonly className?: string
  readonly priority?: boolean
}

/**
 * Aspect-controlled reserved media frame.
 *
 * Renders the official photograph when `asset.src` exists; otherwise renders a
 * styled placeholder. No request is issued while `src` is null.
 */
export function MediaFrame({ asset, className = '', priority = false }: MediaFrameProps) {
  const { t } = useTranslation('pages')

  return (
    <figure
      className={`relative overflow-hidden rounded-card border border-brand-border bg-brand-background-elevated ${aspectClasses[asset.aspect]} ${className}`}
    >
      {asset.src ? (
        <img
          src={asset.src}
          alt={t(asset.altKey)}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          className={`absolute inset-0 size-full object-cover ${asset.objectPosition ?? 'object-center'}`}
        />
      ) : (
        <>
          <div aria-hidden="true" className="absolute inset-0">
            <div className="absolute -end-20 -top-20 size-64 rounded-full bg-brand-primary-subtle blur-3xl" />
            <MediaArtworkLayer artwork={asset.artwork} />
          </div>

          <div className="absolute inset-0 z-10 flex flex-col justify-between p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <span className="text-overline font-bold uppercase tracking-[0.14em] text-brand-text-secondary">
                {t(asset.labelKey)}
              </span>
              <span className="rounded-full border border-brand-border bg-brand-background/70 px-3 py-1 text-overline uppercase tracking-[0.12em] text-brand-text-muted backdrop-blur-sm">
                {t('shared.media.badge')}
              </span>
            </div>

            <div className="my-auto flex flex-col items-center gap-3 py-8 text-center">
              <span
                aria-hidden="true"
                className="select-none font-sans text-h1 font-extrabold tracking-[0.2em] text-brand-surface-elevated"
              >
                SS
              </span>
              <span className="max-w-[18rem] text-body-small text-brand-text-muted">
                {t(asset.noteKey)}
              </span>
            </div>

            <div className="flex items-center gap-3 text-overline uppercase tracking-[0.14em] text-brand-text-muted">
              <span aria-hidden="true" className="h-px flex-1 bg-brand-border-subtle" />
              <span>{t('brand:name')}</span>
            </div>
          </div>
        </>
      )}
    </figure>
  )
}
