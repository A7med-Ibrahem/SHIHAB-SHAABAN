import { useTranslation } from 'react-i18next'
import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom'
import { routePaths } from '@/routes/routePaths'
import { RoutePlaceholder } from './RoutePlaceholder'

/** Generic error UI: no stack traces or technical details are rendered. */
export function RouteErrorPage() {
  const { t } = useTranslation()
  const error = useRouteError()
  const isMissing = isRouteErrorResponse(error) && error.status === 404

  return (
    <main className="flex min-h-screen items-center justify-center bg-brand-background px-6 text-brand-text">
      <section className="w-full max-w-lg">
        <RoutePlaceholder
          titleKey={isMissing ? 'common:notFound' : 'common:routeError'}
          descriptionKey={isMissing ? 'common:notFoundMessage' : undefined}
        />
        <Link
          to={routePaths.public.home}
          className="mt-6 inline-flex rounded-md bg-brand-primary px-4 py-2 text-label font-semibold text-brand-text hover:bg-brand-primary-hover"
        >
          {t('common:backHome')}
        </Link>
      </section>
    </main>
  )
}
