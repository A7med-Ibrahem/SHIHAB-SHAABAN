import { useTranslation } from 'react-i18next'

interface CoachPortraitPlaceholderProps {
  readonly className?: string
}

<img
  src="/images/coach/shihab-hero.png"
  alt="Shihab Shaaban"
  className="absolute inset-0 h-full w-full object-cover object-top"
/>

/**
 * Reserved hero media slot for Shihab's official photograph.
 *
 * Replacement contract:
 * - Keep this component's outer size/positioning (or move the same className to the wrapper).
 * - Replace the inner placeholder content with:
 *     <img src="..." alt="..." className="absolute inset-0 h-full w-full object-cover object-top" />
 * - Keep the red accent/frame in HomeHero if desired, or move it here.
 * No other homepage section needs to change.
 */
export function CoachPortraitPlaceholder({ className = '' }: CoachPortraitPlaceholderProps) {
  const { t } = useTranslation('public')

  return (
    <figure
      className={[
        'relative min-h-80 overflow-hidden border border-brand-border bg-brand-background-elevated',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* Placeholder background / gym-photo feel */}
      <div aria-hidden="true" className="absolute inset-0">
        <div className="absolute inset-0 bg-[linear-gradient(160deg,#1a1a1a_0%,#111111_45%,#0d0d0d_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_35%,rgba(214,40,40,0.12),transparent_72%)]" />
        <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-brand-background via-brand-background/40 to-transparent" />
        <div className="absolute inset-y-0 start-0 w-px bg-brand-border-subtle/70" />
        <div className="absolute inset-y-0 end-0 w-px bg-brand-border-subtle/70" />
        <div className="absolute inset-x-0 top-0 h-px bg-brand-border-subtle/70" />
        {/* Subtle vertical structure lines */}
        <div className="absolute inset-y-0 start-[18%] w-px bg-brand-border-subtle/30" />
        <div className="absolute inset-y-0 start-[36%] w-px bg-brand-border-subtle/20" />
        <div className="absolute inset-y-0 end-[18%] w-px bg-brand-border-subtle/20" />
        {/* Red accent */}
        <div className="absolute bottom-0 start-0 h-1 w-24 bg-brand-primary" />
        <div className="absolute start-6 top-6 h-10 w-px bg-brand-primary/50 sm:start-8 sm:top-8 sm:h-14" />
        <div className="absolute start-6 top-6 h-px w-10 bg-brand-primary/50 sm:start-8 sm:top-8 sm:w-14" />
      </div>

      <div className="relative flex h-full min-h-[inherit] flex-col justify-between p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <span className="inline-flex items-center gap-2 text-overline font-bold uppercase tracking-[0.18em] text-brand-text-muted">
            <span aria-hidden="true" className="inline-block size-1.5 rounded-full bg-brand-primary" />
            {t('home.hero.mediaLabel')}
          </span>
          <span className="rounded-sm border border-brand-border px-2.5 py-1 text-overline font-semibold uppercase tracking-[0.14em] text-brand-text-muted">
            SS
          </span>
        </div>

        <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
          <span
            aria-hidden="true"
            className="select-none font-sans text-[clamp(4.5rem,10vw,8rem)] font-extrabold leading-none tracking-[0.08em] text-brand-surface-elevated/70"
          >
            SS
          </span>
          <span
            aria-hidden="true"
            className="mt-4 h-px w-12 bg-brand-primary/60"
          />
          <span className="mt-4 max-w-[16rem] text-body-small leading-relaxed text-brand-text-muted">
            {t('home.hero.mediaNote')}
          </span>
        </div>

        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-overline font-bold uppercase tracking-[0.16em] text-brand-text-secondary">
              {t('brand:name')}
            </p>
            <p className="mt-1 text-[0.625rem] font-semibold uppercase tracking-[0.14em] text-brand-text-muted">
              {t('brand:descriptor')}
            </p>
          </div>
          <span
            aria-hidden="true"
            className="hidden h-10 w-10 border border-brand-border-subtle sm:block"
          />
        </div>
      </div>

      <figcaption className="sr-only">{t('home.hero.mediaLabel')}</figcaption>
    </figure>
  )
}
