import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { RoutePlaceholder } from '@/components/common/RoutePlaceholder'
import { routePaths } from '@/routes/routePaths'

export function NotFoundPage() {
  const { t } = useTranslation()

  return (
    <main className="flex min-h-screen items-center justify-center bg-brand-background px-6 text-brand-text">
      <section className="w-full max-w-lg text-start">
        <RoutePlaceholder
          titleKey="common:notFound"
          descriptionKey="common:notFoundMessage"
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
