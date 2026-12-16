import { Check, Minus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { PageSectionHeading } from '@/components/common/public/PageSectionHeading'
import {
  packageComparisonRows,
  pricingPackages,
  pricingSectionIds,
} from '../pricingContent'

/**
 * Section 03: package comparison.
 *
 * The table scrolls horizontally inside its own container so the page never
 * overflows. Each cell states inclusion in text for screen readers.
 */
export function PackageComparison() {
  const { t } = useTranslation('pages')

  return (
    <section aria-labelledby={pricingSectionIds.comparisonTitle} className="py-14 sm:py-20">
      <PageSectionHeading
        eyebrow={t('pricing.comparison.eyebrow')}
        title={t('pricing.comparison.title')}
        titleId={pricingSectionIds.comparisonTitle}
        description={t('pricing.comparison.description')}
      />

      <div className="mt-10 overflow-x-auto rounded-card border border-brand-border-subtle bg-brand-background-secondary">
        <table className="w-full min-w-[46rem] border-collapse text-start">
          <caption className="sr-only">{t('pricing.comparison.caption')}</caption>
          <thead>
            <tr className="border-b border-brand-border-subtle">
              <th
                scope="col"
                className="px-4 py-4 text-start text-overline font-bold uppercase tracking-[0.12em] text-brand-text-muted sm:px-6"
              >
                {t('pricing.comparison.featureColumn')}
              </th>
              {pricingPackages.map((pkg) => (
                <th
                  key={pkg.id}
                  scope="col"
                  className="px-3 py-4 text-center text-caption font-semibold text-brand-text sm:px-4"
                >
                  {t(pkg.nameKey)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {packageComparisonRows.map((row) => (
              <tr
                key={row.id}
                className="border-b border-brand-border-subtle last:border-b-0"
              >
                <th
                  scope="row"
                  className="px-4 py-4 text-start text-body-small font-normal text-brand-text-secondary sm:px-6"
                >
                  {t(row.labelKey)}
                </th>
                {pricingPackages.map((pkg) => {
                  const included = row.included[pkg.id]
                  return (
                    <td key={pkg.id} className="px-3 py-4 text-center sm:px-4">
                      {included ? (
                        <>
                          <Check
                            aria-hidden="true"
                            className="mx-auto size-4 text-brand-primary"
                          />
                          <span className="sr-only">
                            {t('pricing.comparison.included')}
                          </span>
                        </>
                      ) : (
                        <>
                          <Minus
                            aria-hidden="true"
                            className="mx-auto size-4 text-brand-text-muted"
                          />
                          <span className="sr-only">
                            {t('pricing.comparison.notIncluded')}
                          </span>
                        </>
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-caption text-brand-text-muted">
        {t('pricing.comparison.note')}
      </p>
    </section>
  )
}
