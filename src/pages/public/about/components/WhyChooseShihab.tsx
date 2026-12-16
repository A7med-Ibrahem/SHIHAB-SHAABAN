import { useTranslation } from 'react-i18next'
import { AboutIcon } from '../AboutIcon'
import { AboutSectionHeading } from '../AboutSectionHeading'
import { aboutSectionIds, whyShihabValues } from '../aboutContent'

/** Section 07: practical coaching values, with no invented social proof. */
export function WhyChooseShihab() {
  const { t } = useTranslation('public')

  return (
    <section aria-labelledby={aboutSectionIds.whyTitle} className="py-14 sm:py-20">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
        <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <AboutSectionHeading
            eyebrow={t('about.why.eyebrow')}
            title={t('about.why.title')}
            titleId={aboutSectionIds.whyTitle}
            description={t('about.why.description')}
          />
          <p className="mt-8 border-s-2 border-brand-primary ps-5 text-body-large font-semibold text-brand-text">
            {t('about.why.closing')}
          </p>
        </div>

        <ul className="min-w-0 border-t border-brand-border-subtle">
          {whyShihabValues.map((value, index) => (
            <li
              key={value.id}
              className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-4 border-b border-brand-border-subtle py-6 first:pt-0 last:pb-0 sm:gap-6"
            >
              <span aria-hidden="true" className="text-overline font-bold text-brand-primary">
                {String(index + 1).padStart(2, '0')}
              </span>

              <div className="min-w-0">
                <div className="flex items-center gap-3">
                  <AboutIcon
                    name={value.icon ?? 'clarity'}
                    className="size-4 shrink-0 text-brand-primary"
                  />
                  <h3 className="min-w-0 break-words text-h4 text-brand-text">
                    {t(value.titleKey)}
                  </h3>
                </div>
                <p className="mt-2 text-body-small text-brand-text-secondary">
                  {t(value.descriptionKey)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
