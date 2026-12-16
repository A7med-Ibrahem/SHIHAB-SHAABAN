import { useTranslation } from 'react-i18next'
import { AboutImagePlaceholder } from '../AboutImagePlaceholder'
import { AboutSectionHeading } from '../AboutSectionHeading'
import { aboutSectionIds, imageReservations } from '../aboutContent'

const factKeys = [
  { labelKey: 'about.story.facts.focusLabel', valueKey: 'about.story.facts.focusValue' },
  { labelKey: 'about.story.facts.formatsLabel', valueKey: 'about.story.facts.formatsValue' },
  { labelKey: 'about.story.facts.audienceLabel', valueKey: 'about.story.facts.audienceValue' },
] as const

/** Section 02: editable coach introduction built on confirmed facts only. */
export function CoachIntroduction() {
  const { t } = useTranslation('public')

  return (
    <section
      id={aboutSectionIds.story}
      aria-labelledby={aboutSectionIds.storyTitle}
      className="scroll-mt-24 border-y border-brand-border-subtle py-14 sm:py-20"
    >
      <div className="grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
        <div className="min-w-0">
          <AboutImagePlaceholder reservation={imageReservations.story} />
        </div>

        <div className="min-w-0">
          <AboutSectionHeading
            eyebrow={t('about.story.eyebrow')}
            title={t('about.story.title')}
            titleId={aboutSectionIds.storyTitle}
            description={t('about.story.lead')}
          />

          <div className="mt-7 space-y-4">
            <p className="text-body-large text-brand-text">
              {t('about.story.paragraphs.one')}
            </p>
            <p className="text-body text-brand-text-secondary">
              {t('about.story.paragraphs.two')}
            </p>
            <p className="text-body text-brand-text-secondary">
              {t('about.story.paragraphs.three')}
            </p>
          </div>

          <dl className="mt-8 grid gap-5 border-t border-brand-border-subtle pt-6 sm:grid-cols-3">
            {factKeys.map((fact) => (
              <div key={fact.labelKey} className="min-w-0">
                <dt className="text-overline font-semibold text-brand-text-muted">
                  {t(fact.labelKey)}
                </dt>
                <dd className="mt-2 text-body-small font-semibold text-brand-text">
                  {t(fact.valueKey)}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
