import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

interface PageHeroProps {
  readonly headingId: string
  readonly eyebrow: string
  readonly titleFirst: string
  readonly titleSecond: string
  readonly description: string
  readonly availability?: string
  readonly note?: string
  readonly primary: ReactNode
  readonly secondary?: ReactNode
  readonly media?: ReactNode
}

/**
 * Shared editorial hero for public content pages.
 *
 * The optional media slot receives a reserved `MediaFrame`; pages without a
 * photograph keep a single-column composition.
 */
export function PageHero({
  headingId,
  eyebrow,
  titleFirst,
  titleSecond,
  description,
  availability,
  note,
  primary,
  secondary,
  media,
}: PageHeroProps) {
  const { i18n } = useTranslation()
  const isRtl = i18n.dir() === 'rtl'

  return (
    <section
      aria-labelledby={headingId}
      className="relative overflow-hidden rounded-card border border-brand-border-subtle bg-brand-background-secondary"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -end-24 -top-24 size-80 rounded-full bg-brand-primary-subtle blur-3xl" />
        <div className="absolute bottom-0 end-0 h-px w-1/2 bg-brand-border-subtle" />
      </div>

      <div
        className={`relative grid gap-10 p-6 sm:p-10 lg:items-center lg:gap-14 lg:p-12 ${
          media ? 'lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]' : ''
        }`}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-10 shrink-0 bg-brand-primary" />
            <p
              className={`text-overline font-bold uppercase text-brand-primary ${
                isRtl ? 'tracking-normal' : 'tracking-[0.16em]'
              }`}
            >
              {eyebrow}
            </p>
          </div>

          <h1
            id={headingId}
            aria-label={`${titleFirst} ${titleSecond}`}
            className="mt-5 break-words text-h2 font-extrabold text-brand-text sm:text-h1 xl:text-display"
          >
            <span className="block">{titleFirst}</span>
            <span className="mt-1 block text-brand-text-secondary">{titleSecond}</span>
          </h1>

          <p className="mt-6 max-w-2xl text-body-large text-brand-text-secondary">
            {description}
          </p>

          {availability && (
            <div className="mt-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-border bg-brand-surface px-3 py-1 text-caption font-semibold text-brand-text-secondary">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-brand-primary" />
                {availability}
              </span>
            </div>
          )}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            {primary}
            {secondary}
          </div>

          {note && <p className="mt-5 text-caption text-brand-text-muted">{note}</p>}
        </div>

        {media && <div className="min-w-0">{media}</div>}
      </div>
    </section>
  )
}
