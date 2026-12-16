import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, Mail, Phone, RefreshCw, UserRound } from 'lucide-react'
import { Avatar, Badge, Button, Card, CardContent, CardHeader, EmptyState, Spinner } from '@/components/ui'
import { getClientDashboard } from '@/features/client/api'
import type { ClientDashboardDto } from '@/features/client/types'
import { routePaths } from '@/routes/routePaths'

function formatDate(value: string | null | undefined, locale: string): string {
  if (!value) return '—'
  const date = value.length <= 10 ? new Date(`${value}T00:00:00`) : new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long', day: 'numeric' }).format(date)
}

export function ClientProfilePage() {
  const { t, i18n } = useTranslation(['client', 'common'])
  const [data, setData] = useState<ClientDashboardDto | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      setData(await getClientDashboard())
    } catch {
      setError(t('client:profile.loadError'))
    } finally {
      setLoading(false)
    }
  }, [t])

  useEffect(() => {
    let mounted = true
    async function run() {
      setLoading(true)
      setError(null)
      try {
        const result = await getClientDashboard()
        if (mounted) setData(result)
      } catch {
        if (mounted) setError(t('client:profile.loadError'))
      } finally {
        if (mounted) setLoading(false)
      }
    }
    void run()
    return () => { mounted = false }
  }, [t])

  const locale = i18n.language.startsWith('ar') ? 'ar-EG' : 'en-US'
  const profile = data?.profile

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl">
        <div className="flex items-center gap-3 py-16 text-brand-text-secondary" role="status" aria-live="polite">
          <Spinner size="md" />
          <span className="text-body">{t('common:loading')}</span>
        </div>
      </div>
    )
  }

  if (error || !profile) {
    return (
      <div className="mx-auto max-w-4xl">
        <Card>
          <CardContent className="py-8">
            <EmptyState
              icon={<RefreshCw />}
              title={t('client:profile.loadErrorTitle')}
              description={error ?? t('client:profile.loadError')}
              action={<Button variant="outline" onClick={() => void load()}>{t('common:retry')}</Button>}
            />
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link to={routePaths.client.root} className="inline-flex items-center gap-2 text-label font-medium text-brand-text-secondary hover:text-brand-text transition-colors">
          <ArrowLeft aria-hidden="true" className="size-4 rtl:-scale-x-100" />
          {t('client:profile.backToDashboard')}
        </Link>
        <h2 className="mt-3 text-h2 text-brand-text">{t('client:profile.title')}</h2>
        <p className="mt-2 text-body text-brand-text-secondary">{t('client:profile.subtitle')}</p>
      </div>

      <Card>
        <CardContent className="p-6 md:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <Avatar name={profile.fullName} alt="" size="lg" className="shrink-0" />
            <div className="min-w-0">
              <p className="text-h3 text-brand-text break-words">{profile.fullName}</p>
              <p className="mt-1 text-body text-brand-text-secondary break-all">{profile.email}</p>
              <div className="mt-3">
                <Badge variant={profile.isActive ? 'success' : 'error'}>
                  {profile.isActive ? t('client:dashboard.active') : t('client:dashboard.inactive')}
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h3 className="flex items-center gap-2 text-h4 text-brand-text">
            <UserRound aria-hidden="true" className="size-5 text-brand-primary" />
            {t('client:profile.detailsTitle')}
          </h3>
          <p className="mt-1 text-body-small text-brand-text-secondary">{t('client:profile.detailsDesc')}</p>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-brand-border bg-brand-background-elevated/30 p-4">
              <dt className="text-caption text-brand-text-muted">{t('common:fields.fullName')}</dt>
              <dd className="mt-1 text-body font-medium text-brand-text break-words">{profile.fullName}</dd>
            </div>
            <div className="rounded-lg border border-brand-border bg-brand-background-elevated/30 p-4">
              <dt className="flex items-center gap-2 text-caption text-brand-text-muted"><Mail aria-hidden="true" className="size-3.5" />{t('common:fields.email')}</dt>
              <dd className="mt-1 text-body font-medium text-brand-text break-all">{profile.email}</dd>
            </div>
            <div className="rounded-lg border border-brand-border bg-brand-background-elevated/30 p-4">
              <dt className="flex items-center gap-2 text-caption text-brand-text-muted"><Phone aria-hidden="true" className="size-3.5" />{t('client:dashboard.phone')}</dt>
              <dd className="mt-1 text-body font-medium text-brand-text">{profile.phoneNumber || t('client:dashboard.notProvided')}</dd>
            </div>
            <div className="rounded-lg border border-brand-border bg-brand-background-elevated/30 p-4">
              <dt className="text-caption text-brand-text-muted">{t('client:profile.dateOfBirth')}</dt>
              <dd className="mt-1 text-body font-medium text-brand-text">{formatDate(profile.dateOfBirth, locale)}</dd>
            </div>
            <div className="rounded-lg border border-brand-border bg-brand-background-elevated/30 p-4">
              <dt className="text-caption text-brand-text-muted">{t('client:profile.gender')}</dt>
              <dd className="mt-1 text-body font-medium text-brand-text">{profile.gender || t('client:dashboard.notProvided')}</dd>
            </div>
            <div className="rounded-lg border border-brand-border bg-brand-background-elevated/30 p-4">
              <dt className="text-caption text-brand-text-muted">{t('client:dashboard.memberSince')}</dt>
              <dd className="mt-1 text-body font-medium text-brand-text">{formatDate(profile.createdAtUtc, locale)}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <p className="text-body-small text-brand-text-muted">{t('client:profile.readOnlyNote')}</p>
    </div>
  )
}

