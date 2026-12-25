import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AlertTriangle, CalendarClock, CreditCard, Dumbbell, Inbox, Mail, MessageSquare, UserCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, EmptyState, Spinner } from '@/components/ui'
import { apiRequest } from '@/lib/api/client'
import { useAuth } from '@/features/auth/useAuth'
import { routePaths } from '@/routes/routePaths'
import { getSubscriptionsSummary } from '@/features/subscriptions/api'
import type { SubscriptionSummary } from '@/features/subscriptions/types'
import { getCoachWorkoutSummary } from '@/features/workouts/api'
import type { CoachWorkoutSummary } from '@/features/workouts/types'

type ContactSummary = {
  total: number
  new: number
  read: number
  replied: number
  archived: number
}

export function CoachOverviewPage() {
  const { t } = useTranslation(['coach', 'common', 'phase2', 'phase3'])
  const { state } = useAuth()
  const user = state.status === 'authenticated' ? state.user : null

  const [summary, setSummary] = useState<ContactSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [subSummary, setSubSummary] = useState<SubscriptionSummary | null>(null)
  const [subLoading, setSubLoading] = useState(true)

  const [workoutSummary, setWorkoutSummary] = useState<CoachWorkoutSummary | null>(null)
  const [workoutLoading, setWorkoutLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const data = await apiRequest<ContactSummary>('/api/v1/contact-messages/summary')
        if (mounted) setSummary(data)
      } catch {
        if (mounted) setError(t('coach:inbox.loadError'))
      } finally {
        if (mounted) setLoading(false)
      }
    }
    void load()
    return () => { mounted = false }
  }, [t])

  useEffect(() => {
    let mounted = true
    async function loadSubs() {
      setSubLoading(true)
      try {
        const data = await getSubscriptionsSummary()
        if (mounted) setSubSummary(data)
      } catch {
        // non-blocking; keep null
      } finally {
        if (mounted) setSubLoading(false)
      }
    }
    void loadSubs()
    return () => { mounted = false }
  }, [])

  useEffect(() => {
    let mounted = true
    async function loadWorkouts() {
      setWorkoutLoading(true)
      try {
        const data = await getCoachWorkoutSummary()
        if (mounted) setWorkoutSummary(data)
      } catch {
        // non-blocking; keep null
      } finally {
        if (mounted) setWorkoutLoading(false)
      }
    }
    void loadWorkouts()
    return () => { mounted = false }
  }, [])

  const statCards = [
    { key: 'total', label: t('coach:dashboardPage.totalMessages'), value: summary?.total ?? 0, tone: 'text-brand-text' },
    { key: 'new', label: t('coach:dashboardPage.newMessages'), value: summary?.new ?? 0, tone: 'text-brand-primary' },
    { key: 'read', label: t('coach:dashboardPage.readMessages'), value: summary?.read ?? 0, tone: 'text-brand-text-secondary' },
    { key: 'replied', label: t('coach:dashboardPage.repliedMessages'), value: summary?.replied ?? 0, tone: 'text-success' },
    { key: 'archived', label: t('coach:dashboardPage.archivedMessages'), value: summary?.archived ?? 0, tone: 'text-brand-text-muted' },
  ]

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <p className="text-overline uppercase tracking-[0.14em] text-brand-primary">{t('coach:workspace')}</p>
        <h2 className="mt-2 text-h2 text-brand-text">
          {user?.fullName ? t('coach:dashboardPage.welcomeWithName', { name: user.fullName }) : t('coach:dashboardPage.welcome')}
        </h2>
        <p className="mt-2 max-w-2xl text-body text-brand-text-secondary">{t('coach:dashboardPage.subtitle')}</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <h3 className="flex items-center gap-2 text-h4">
              <UserCircle aria-hidden="true" className="size-5 text-brand-primary" />
              {t('coach:dashboardPage.accountTitle')}
            </h3>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-caption text-brand-text-muted">{t('common:fields.fullName')}</p>
              <p className="text-body text-brand-text">{user?.fullName ?? t('common:loading')}</p>
            </div>
            <div>
              <p className="text-caption text-brand-text-muted">{t('coach:dashboardPage.emailLabel')}</p>
              <p className="text-body text-brand-text break-all">{user?.email ?? '—'}</p>
            </div>
            <div>
              <p className="text-caption text-brand-text-muted">{t('coach:dashboardPage.roleLabel')}</p>
              <p className="text-body text-brand-text">{t('coach:coachRole')}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between gap-4">
            <div>
              <h3 className="flex items-center gap-2 text-h4">
                <Inbox aria-hidden="true" className="size-5 text-brand-primary" />
                {t('coach:dashboardPage.inboxSummary')}
              </h3>
              <p className="mt-1 text-body-small text-brand-text-secondary">{t('coach:dashboardPage.inboxSummaryDesc')}</p>
            </div>
            <Link
              to={routePaths.coach.contactMessages}
              className="inline-flex items-center gap-2 rounded-md border border-brand-border px-3 py-2 text-label font-medium text-brand-text hover:bg-brand-surface-muted transition-colors"
            >
              <MessageSquare aria-hidden="true" className="size-4" />
              {t('coach:dashboardPage.viewAll')}
            </Link>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center gap-3 py-6 text-brand-text-secondary">
                <Spinner size="sm" />
                <span>{t('common:loading')}</span>
              </div>
            ) : error ? (
              <EmptyState
                icon={<Mail />}
                title={t('coach:inbox.loadError')}
                description={t('coach:dashboardPage.noData')}
              />
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                {statCards.map((card) => (
                  <div key={card.key} className="rounded-lg border border-brand-border bg-brand-background-elevated/40 p-4">
                    <p className="text-caption text-brand-text-muted">{card.label}</p>
                    <p className={`mt-2 text-h3 font-bold ${card.tone}`}>{card.value}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Subscriptions summary */}
      <Card>
        <CardHeader className="flex-row items-center justify-between gap-4">
          <div>
            <h3 className="flex items-center gap-2 text-h4">
              <CreditCard aria-hidden="true" className="size-5 text-brand-primary" />
              {t('phase2:subscriptions.title')}
            </h3>
            <p className="mt-1 text-body-small text-brand-text-secondary">{t('phase2:subscriptions.subtitle')}</p>
          </div>
          <Link
            to={routePaths.coach.subscriptions}
            className="inline-flex items-center gap-2 rounded-md border border-brand-border px-3 py-2 text-label font-medium text-brand-text hover:bg-brand-surface-muted transition-colors"
          >
            {t('phase2:subscriptions.open')}
          </Link>
        </CardHeader>
        <CardContent>
          {subLoading ? (
            <div className="flex items-center gap-3 py-6 text-brand-text-secondary">
              <Spinner size="sm" />
              <span>{t('common:loading')}</span>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <Link to={routePaths.coach.subscriptions} className="rounded-lg border border-brand-border bg-brand-background-elevated/40 p-4 hover:border-brand-border-strong transition-colors">
                <div className="flex items-center gap-2 text-caption text-brand-text-muted"><CalendarClock className="size-4 text-warning" aria-hidden="true" />{t('phase2:summary.expiring7')}</div>
                <p className="mt-2 text-h3 font-bold text-warning">{subSummary?.expiringWithin7DaysCount ?? 0}</p>
              </Link>
              <Link to={routePaths.coach.subscriptions} className="rounded-lg border border-brand-border bg-brand-background-elevated/40 p-4 hover:border-brand-border-strong transition-colors">
                <div className="flex items-center gap-2 text-caption text-brand-text-muted"><AlertTriangle className="size-4 text-error" aria-hidden="true" />{t('phase2:summary.unpaidPartial')}</div>
                <p className="mt-2 text-h3 font-bold text-error">{subSummary?.unpaidOrPartialCount ?? 0}</p>
              </Link>
              <div className="rounded-lg border border-brand-border bg-brand-background-elevated/40 p-4">
                <p className="text-caption text-brand-text-muted">{t('phase2:summary.active')}</p>
                <p className="mt-2 text-h3 font-bold text-brand-text">{subSummary?.activeCount ?? 0}</p>
              </div>
              <div className="rounded-lg border border-brand-border bg-brand-background-elevated/40 p-4">
                <p className="text-caption text-brand-text-muted">{t('phase2:summary.expired')}</p>
                <p className="mt-2 text-h3 font-bold text-brand-text-muted">{subSummary?.expiredCount ?? 0}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Workouts summary */}
      <Card>
        <CardHeader className="flex-row items-center justify-between gap-4">
          <div>
            <h3 className="flex items-center gap-2 text-h4">
              <Dumbbell aria-hidden="true" className="size-5 text-brand-primary" />
              {t('phase3:overview.title')}
            </h3>
            <p className="mt-1 text-body-small text-brand-text-secondary">{t('phase3:overview.subtitle')}</p>
          </div>
          <Link
            to={routePaths.coach.workouts}
            className="inline-flex items-center gap-2 rounded-md border border-brand-border px-3 py-2 text-label font-medium text-brand-text hover:bg-brand-surface-muted transition-colors"
          >
            {t('phase3:overview.open')}
          </Link>
        </CardHeader>
        <CardContent>
          {workoutLoading ? (
            <div className="flex items-center gap-3 py-6 text-brand-text-secondary">
              <Spinner size="sm" />
              <span>{t('common:loading')}</span>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-brand-border bg-brand-background-elevated/40 p-4">
                <p className="text-caption text-brand-text-muted">{t('phase3:overview.activePlans')}</p>
                <p className="mt-2 text-h3 font-bold text-brand-primary">{workoutSummary?.activePlansCount ?? 0}</p>
              </div>
              <div className="rounded-lg border border-brand-border bg-brand-background-elevated/40 p-4">
                <p className="text-caption text-brand-text-muted">{t('phase3:overview.clientsWithoutPlan')}</p>
                <p className="mt-2 text-h3 font-bold text-warning">{workoutSummary?.clientsWithoutActivePlanCount ?? 0}</p>
              </div>
              <div className="rounded-lg border border-brand-border bg-brand-background-elevated/40 p-4">
                <p className="text-caption text-brand-text-muted">{t('phase3:overview.sessionsLast7Days')}</p>
                <p className="mt-2 text-h3 font-bold text-brand-text">{workoutSummary?.sessionsCompletedLast7DaysCount ?? 0}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h3 className="text-h4">{t('coach:dashboardPage.quickActions')}</h3>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Link
              to={routePaths.coach.contactMessages}
              className="inline-flex items-center gap-2 rounded-md bg-brand-primary px-4 py-2.5 text-label font-semibold text-brand-text hover:bg-brand-primary-hover transition-colors"
            >
              <MessageSquare aria-hidden="true" className="size-4" />
              {t('coach:dashboardPage.openInbox')}
            </Link>
            <Link
              to={routePaths.coach.subscriptions}
              className="inline-flex items-center gap-2 rounded-md border border-brand-border px-4 py-2.5 text-label font-semibold text-brand-text hover:bg-brand-surface-muted transition-colors"
            >
              <CreditCard aria-hidden="true" className="size-4" />
              {t('phase2:subscriptions.open')}
            </Link>
            <Link
              to={routePaths.coach.workouts}
              className="inline-flex items-center gap-2 rounded-md border border-brand-border px-4 py-2.5 text-label font-semibold text-brand-text hover:bg-brand-surface-muted transition-colors"
            >
              <Dumbbell aria-hidden="true" className="size-4" />
              {t('phase3:overview.open')}
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
