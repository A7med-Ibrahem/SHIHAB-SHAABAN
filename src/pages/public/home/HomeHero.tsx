import { Play } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { WhatsAppLink } from '@/components/common/public/WhatsAppLink'
import { HERO_IMAGE_ALT, HERO_IMAGE_SRC, HERO_VIDEO_URL, homeHeroStats } from './homeHeroConfig'

function WatchVideoButton({ label }: { readonly label: string }) {
  const className =
    'group inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-md border border-brand-border-strong bg-transparent px-5 text-label font-semibold text-brand-text transition-colors duration-150 motion-reduce:transition-none hover:border-brand-primary hover:bg-brand-primary-subtle focus-visible:shadow-focus focus-visible:outline-none sm:w-auto'

  const content = (
    <>
      <span
        aria-hidden="true"
        className="inline-flex size-8 items-center justify-center rounded-full border border-brand-primary/60 bg-brand-primary-subtle text-brand-primary transition-colors duration-150 group-hover:bg-brand-primary group-hover:text-brand-text"
      >
        <Play className="size-3.5 fill-current ps-0.5" />
      </span>
      <span>{label}</span>
    </>
  )

  if (HERO_VIDEO_URL) {
    return (
      <a href={HERO_VIDEO_URL} target="_blank" rel="noopener noreferrer" className={className}>
        {content}
      </a>
    )
  }

  return (
    <button type="button" className={className} aria-label={label}>
      {content}
    </button>
  )
}

/**
 * Homepage hero: one cinematic composition.
 * Layout (desktop): headline left, coach portrait integrated center-right, optional stats far right.
 * The portrait is absolutely positioned and blended into the background (no card/frame).
 */
export function HomeHero() {
  const { t } = useTranslation('public')
  const hasStats = homeHeroStats.length > 0

  return (
    <section
      aria-labelledby="home-hero-title"
      className="relative isolate -mx-4 -mt-10 overflow-hidden bg-brand-background sm:-mx-6 sm:-mt-12 lg:-mx-8"
    >
      {/* === Background layer (continuous cinematic environment) === */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
        <div className="absolute inset-0 bg-brand-background" />
        {/* Red atmosphere behind coach area */}
        <div className="absolute inset-y-0 end-0 w-[65%] bg-[radial-gradient(ellipse_70%_65%_at_62%_42%,rgba(214,40,40,0.18),transparent_72%)]" />
        <div className="absolute bottom-0 end-[10%] h-[45%] w-[40%] bg-[radial-gradient(ellipse_60%_70%_at_50%_80%,rgba(214,40,40,0.10),transparent_75%)]" />
        {/* Subtle diagonal structure */}
        <div className="absolute -end-10 top-[12%] h-px w-[38%] origin-right rotate-[-18deg] bg-brand-primary/15" />
        <div className="absolute -end-6 top-[16%] h-px w-[28%] origin-right rotate-[-18deg] bg-brand-primary/10" />
        <div className="absolute start-[38%] top-0 hidden h-full w-px bg-brand-border-subtle/20 lg:block" />
        {/* Left edge accent */}
        <div className="absolute inset-y-0 start-0 w-[3px] bg-brand-primary/70" />
        {/* Bottom line */}
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-brand-primary/50 via-brand-border-subtle/60 to-transparent" />
      </div>

      {/* === Coach portrait layer (center-right, integrated) === */}
      <div className="pointer-events-none absolute inset-y-0 end-0 z-[1] hidden w-[62%] lg:block xl:w-[58%] 2xl:w-[55%]">
        <img
          src={HERO_IMAGE_SRC}
          alt={HERO_IMAGE_ALT}
          className="absolute inset-0 h-full w-full object-cover object-[center_15%]"
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
        {/* Blend image into the dark hero (no rectangular boundary) */}
        <div className="absolute inset-y-0 start-0 w-[48%] bg-gradient-to-r from-brand-background via-brand-background/75 to-transparent" />
        <div className="absolute inset-y-0 start-0 w-[20%] bg-gradient-to-r from-brand-background to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-[26%] bg-gradient-to-t from-brand-background via-brand-background/70 to-transparent" />
        <div className="absolute inset-x-0 top-0 h-[12%] bg-gradient-to-b from-brand-background/60 to-transparent" />
        <div className="absolute inset-y-0 end-0 w-[10%] bg-gradient-to-l from-brand-background/50 to-transparent" />
        {/* Subtle red edge light near subject */}
        <div className="absolute inset-y-0 start-[18%] w-[20%] bg-[radial-gradient(ellipse_50%_60%_at_20%_50%,rgba(214,40,40,0.10),transparent_70%)]" />
      </div>

      {/* === Content layer === */}
      <div className="relative z-[2] mx-auto flex w-full max-w-7xl flex-col px-4 sm:px-6 lg:px-8">
        <div className="flex min-h-0 flex-col lg:min-h-[calc(100svh-4rem)] lg:flex-row lg:items-stretch">
          {/* Left: headline + copy */}
          <div className="flex min-w-0 flex-col justify-center pb-6 pt-10 sm:pb-8 sm:pt-14 lg:max-w-[52%] lg:pb-16 lg:pt-16 xl:max-w-[50%] xl:pb-20 xl:pt-20">
            <div className="flex items-center gap-4">
              <span aria-hidden="true" className="h-px w-10 bg-brand-primary sm:w-14" />
              <p className="text-overline font-bold uppercase tracking-[0.2em] text-brand-text-secondary">
                {t('home.hero.heading')}
              </p>
            </div>

            <h1
              id="home-hero-title"
              className="mt-6 font-sans text-[clamp(2.75rem,10vw,4.75rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.035em] sm:text-[clamp(3.75rem,8.5vw,5.75rem)] lg:text-[clamp(4rem,5.6vw,5.8rem)] xl:text-[clamp(4.5rem,5.8vw,6.6rem)]"
            >
              <span className="block text-brand-text drop-shadow-[0_2px_18px_rgba(0,0,0,0.55)]">
                {t('home.hero.nameFirst')}
              </span>
              <span className="mt-1 block text-brand-primary drop-shadow-[0_2px_18px_rgba(0,0,0,0.35)] sm:mt-2">
                {t('home.hero.nameSecond')}
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-label font-semibold uppercase tracking-[0.16em] text-brand-text-secondary sm:text-body-small sm:tracking-[0.2em]">
              {t('home.hero.tagline')}
            </p>

            <div aria-hidden="true" className="mt-8 flex items-center gap-3 sm:mt-10">
              <span className="h-px w-16 bg-brand-primary/70" />
              <span className="size-1.5 rotate-45 bg-brand-primary" />
              <span className="h-px w-6 bg-brand-border-strong" />
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:items-center sm:gap-4">
              <WhatsAppLink
                label={t('home.hero.primaryCta')}
                message={t('whatsapp.applyMessage')}
                className="min-h-12 w-full px-6 sm:w-auto"
              />
              <WatchVideoButton label={t('home.hero.secondaryCta')} />
            </div>
          </div>

          {/* Right spacer / stats on desktop (keeps content left; image lives behind) */}
          <div className="hidden flex-1 lg:block" aria-hidden={!hasStats}>
            {hasStats && (
              <aside
                aria-label={t('home.hero.statsLabel', { defaultValue: 'Highlights' })}
                className="ms-auto flex h-full w-36 flex-col justify-end border-s border-brand-border-subtle/60 pb-16 ps-6 xl:w-40 xl:pb-20"
              >
                <div className="flex flex-col gap-8">
                  {homeHeroStats.map((stat, index) => (
                    <div key={`${stat.label}-${index}`} className="relative">
                      <span
                        aria-hidden="true"
                        className="absolute -start-6 top-1.5 h-px w-3 bg-brand-primary"
                      />
                      <p className="text-h3 font-extrabold leading-none text-brand-text xl:text-h2">
                        {stat.value}
                      </p>
                      <p className="mt-2 text-overline font-semibold uppercase tracking-[0.12em] text-brand-text-muted">
                        {stat.label}
                      </p>
                    </div>
                  ))}
                </div>
              </aside>
            )}
          </div>
        </div>

        {/* Mobile/tablet portrait (visible below copy; blended, no card) */}
        <div className="relative -mx-4 mt-2 sm:-mx-6 lg:hidden">
          <div className="relative h-[min(72svh,34rem)] min-h-[22rem] w-full sm:h-[min(74svh,40rem)]">
            <img
              src={HERO_IMAGE_SRC}
              alt={HERO_IMAGE_ALT}
              className="absolute inset-0 h-full w-full object-cover object-[center_15%]"
              loading="eager"
              decoding="async"
            />
            {/* Blend edges into hero background */}
            <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-brand-background via-brand-background/70 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-brand-background via-brand-background/70 to-transparent" />
            <div className="absolute inset-y-0 start-0 w-16 bg-gradient-to-r from-brand-background/80 to-transparent" />
            <div className="absolute inset-y-0 end-0 w-16 bg-gradient-to-l from-brand-background/80 to-transparent" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_50%_at_60%_40%,rgba(214,40,40,0.12),transparent_75%)]" />
          </div>
        </div>

        {/* Mobile stats (only when real stats are configured) */}
        {hasStats && (
          <div className="border-t border-brand-border-subtle py-6 lg:hidden">
            <ul className="grid grid-cols-2 gap-6 sm:grid-cols-3">
              {homeHeroStats.map((stat, index) => (
                <li key={`${stat.label}-m-${index}`}>
                  <p className="text-h3 font-extrabold leading-none text-brand-text">
                    {stat.value}
                  </p>
                  <p className="mt-2 text-overline font-semibold uppercase tracking-[0.12em] text-brand-text-muted">
                    {stat.label}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}
