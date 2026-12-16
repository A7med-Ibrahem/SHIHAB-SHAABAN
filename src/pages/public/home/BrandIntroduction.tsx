import { useTranslation } from 'react-i18next'

const pointKeys = ['individual', 'formats', 'conversation'] as const

/** Concise brand positioning without invented biography or credential claims. */
export function BrandIntroduction() {
  const { t } = useTranslation('public')

  return (
    <section
      aria-labelledby="home-intro-title"
      className="border-y border-brand-border-subtle py-14 sm:py-20"
    >
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
        <div className="max-w-xl">
          <p className="text-overline font-bold uppercase tracking-[0.16em] text-brand-primary">
            {t('home.intro.eyebrow')}
          </p>
          <h2 id="home-intro-title" className="mt-3 text-h3 text-brand-text sm:text-h2">
            {t('home.intro.title')}
          </h2>
        </div>

        <div className="min-w-0">
          <p className="text-body-large text-brand-text-secondary">
            {t('home.intro.description')}
          </p>

          <ul className="mt-8 border-t border-brand-border-subtle">
            {pointKeys.map((key, index) => (
              <li
                key={key}
                className="flex items-start gap-4 border-b border-brand-border-subtle py-4"
              >
                <span aria-hidden="true" className="pt-0.5 text-overline font-bold text-brand-primary">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="text-body-small font-semibold text-brand-text">
                  {t(`home.intro.points.${key}`)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
