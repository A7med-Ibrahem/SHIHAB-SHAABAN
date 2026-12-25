import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { Weekday } from '@/features/workouts/types'
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Circle,
  CreditCard,
  Dumbbell,
  Mail,
  Phone,
  RefreshCw,
  Salad,
  TrendingUp,
  UserRound,
} from 'lucide-react'
import { Avatar, Badge, Button, Card, CardContent, CardHeader, EmptyState, Spinner } from '@/components/ui'
import { useAuth } from '@/features/auth/useAuth'
import { getClientDashboard } from '@/features/client/api'
import type { ClientDashboardDto } from '@/features/client/types'
import { routePaths } from '@/routes/routePaths'
import { getMySubscription } from '@/features/subscriptions/api'
import type { ClientSubscriptionView } from '@/features/subscriptions/types'
import { getMyTodayWorkout } from '@/features/workouts/api'
import type { ClientTodayWorkout } from '@/features/workouts/types'

const EGYPT_WEEKDAYS: Weekday[] = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']

function formatDate(value: string | null | undefined, locale: string): string {
  if (!value) return '-'
  const date = value.length <= 10 ? new Date(`${value}T00:00:00`) : new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long', day: 'numeric' }).format(date)
}

function formatToday(locale: string): string {
  return new Intl.DateTimeFormat(locale, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).format(new Date())
}

export function ClientDashboardPage() {
  const { t, i18n } = useTranslation(['client', 'common', 'phase2', 'phase3'])
  const { state } = useAuth()
  const authUser = state.status === 'authenticated' ? state.user : null

  const [data, setData] = useState<ClientDashboardDto | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [subView, setSubView] = useState<ClientSubscriptionView | null>(null)
  const [subLoading, setSubLoading] = useState(true)

  const [workoutView, setWorkoutView] = useState<ClientTodayWorkout | null>(null)
  const [workoutLoading, setWorkoutLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await getClientDashboard()
      setData(result)
    } catch {
      setError(t('client:dashboard.loadError'))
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
        if (mounted) setError(t('client:dashboard.loadError'))
      } finally {
        if (mounted) setLoading(false)
      }
    }
    void run()
    return () => { mounted = false }
  }, [t])

  useEffect(() => {
    let mounted = true
    async function run() {
      setSubLoading(true)
      try {
        const result = await getMySubscription()
        if (mounted) setSubView(result)
      } catch {
        // non-blocking
      } finally {
        if (mounted) setSubLoading(false)
      }
    }
    void run()
    return () => { mounted = false }
  }, [])

  useEffect(() => {
    let mounted = true
    async function run() {
      setWorkoutLoading(true)
      try {
        const result = await getMyTodayWorkout()
        if (mounted) setWorkoutView(result)
      } catch {
        // non-blocking: dashboard stays usable when workout data cannot load
      } finally {
        if (mounted) setWorkoutLoading(false)
      }
    }
    void run()
    return () => { mounted = false }
  }, [])

  const locale = i18n.language.startsWith('ar') ? 'ar-EG' : 'en-US'
  const displayName = (data?.profile.fullName?.trim() || authUser?.fullName?.trim() || t('client:clientAccount'))
  const firstName = displayName.split(/\s+/)[0] || displayName

  const completion = data?.profileCompletion
  const completionColor = (completion?.percentage ?? 0) >= 100
    ? 'bg-success'
    : (completion?.percentage ?? 0) >= 60
      ? 'bg-brand-primary'
      : 'bg-warning'

  const quickLinks = useMemo(() => ([
    { to: routePaths.client.workout, label: t('client:items.workout'), icon: Dumbbell, description: t('client:dashboard.quickLinks.workout') },
    { to: routePaths.client.nutrition, label: t('client:items.nutrition'), icon: Salad, description: t('client:dashboard.quickLinks.nutrition') },
    { to: routePaths.client.progress, label: t('client:items.progress'), icon: TrendingUp, description: t('client:dashboard.quickLinks.progress') },
    { to: routePaths.client.profile, label: t('client:items.profile'), icon: UserRound, description: t('client:dashboard.quickLinks.profile') },
  ]), [t])

  const completionLabel = (key: string) => t(`client:dashboard.completionItems.${key}`)

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl">
        <div className="flex items-center gap-3 py-16 text-brand-text-secondary" role="status" aria-live="polite">
          <Spinner size="md" />
          <span className="text-body">{t('common:loading')}</span>
        </div>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-6xl">
        <Card>
          <CardContent className="py-8">
            <EmptyState
              icon={<RefreshCw />}
              title={t('client:dashboard.loadErrorTitle')}
              description={error ?? t('client:dashboard.loadError')}
              action={<Button variant="outline" onClick={() => void load()}>{t('common:retry')}</Button>}
            />
          </CardContent>
        </Card>
      </div>
    )
  }

  const profile = data.profile
  const current = subView?.current ?? null
  const showExpiryBanner = !!current && (current.effectiveStatus === 'Expired' || (current.effectiveStatus === 'Active' && current.daysRemaining <= 7))
  const bannerExpired = current?.effectiveStatus === 'Expired'

  const statusVariant = (st: string): 'success' | 'warning' | 'error' | 'neutral' => st === 'Active' ? 'success' : st === 'Paused' ? 'warning' : st === 'Expired' ? 'error' : 'neutral'
  const payVariant = (st: string): 'success' | 'warning' | 'error' | 'neutral' => st === 'Paid' ? 'success' : st === 'PartiallyPaid' ? 'warning' : st === 'Unpaid' ? 'error' : 'neutral'
  const fmtMoney = (value: number | null | undefined) => value === null || value === undefined ? '-' : new Intl.NumberFormat(locale, { style: 'currency', currency: 'EGP', maximumFractionDigits: 2 }).format(value)

  const workoutDays = workoutView?.plan?.days ?? []
  const todayIndex = workoutView ? EGYPT_WEEKDAYS.indexOf(workoutView.weekday) : -1
  const nextDay = todayIndex < 0 ? null : (() => {
    for (let offset = 1; offset <= 7; offset += 1) {
      const weekday = EGYPT_WEEKDAYS[(todayIndex + offset) % 7]
      const day = workoutDays.find((d) => d.weekday === weekday)
      if (day) return { weekday, name: day.name }
    }
    return null
  })()

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {showExpiryBanner && (
        <div className={`rounded-lg border px-4 py-3 text-sm flex items-start gap-3 ${bannerExpired ? 'border-error/40 bg-error/10 text-error' : 'border-warning/40 bg-warning/10 text-warning'}`} role="status">
          <AlertTriangle className="size-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-medium">{bannerExpired ? t('phase2:client.bannerExpired') : t('phase2:client.bannerExpiring', { days: current?.daysRemaining ?? 0 })}</p>
            <Link to={routePaths.client.subscription} className="underline mt-1 inline-block">{t('phase2:subscriptions.open')}</Link>
          </div>
        </div>
      )}

      {/* Welcome */}
      <Card className="overflow-hidden border-brand-border-strong bg-gradient-to-br from-brand-surface-elevated to-brand-surface">
        <CardContent className="p-6 md:p-8">
          <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
            <div className="flex min-w-0 items-start gap-4">
              <Avatar name={displayName} alt="" size="lg" className="shrink-0" />
              <div className="min-w-0">
                <p className="text-overline uppercase tracking-[0.14em] text-brand-primary">{t('client:dashboard.eyebrow')}</p>
                <h2 className="mt-2 text-h2 text-brand-text break-words">
                  {t('client:dashboard.welcome', { name: firstName })}
                </h2>
                <p className="mt-2 max-w-2xl text-body text-brand-text-secondary">
                  {t('client:dashboard.welcomeMessage')}
                </p>
                <div className="mt-4 inline-flex items-center gap-2 rounded-md border border-brand-border bg-brand-background/40 px-3 py-2 text-caption text-brand-text-muted">
                  <CalendarDays aria-hidden="true" className="size-4 text-brand-primary" />
                  <span>{formatToday(locale)}</span>
                </div>
              </div>
            </div>
            <Link
              to={routePaths.client.profile}
              className="inline-flex items-center gap-2 self-start rounded-md border border-brand-border px-4 py-2.5 text-label font-medium text-brand-text hover:bg-brand-surface-muted transition-colors"
            >
              <UserRound aria-hidden="true" className="size-4" />
              {t('client:dashboard.viewProfile')}
            </Link>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Account overview */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <h3 className="flex items-center gap-2 text-h4 text-brand-text">
              <UserRound aria-hidden="true" className="size-5 text-brand-primary" />
              {t('client:dashboard.accountOverview')}
            </h3>
            <p className="mt-1 text-body-small text-brand-text-secondary">{t('client:dashboard.accountOverviewDesc')}</p>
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
                <dt className="text-caption text-brand-text-muted">{t('client:dashboard.accountStatus')}</dt>
                <dd className="mt-2">
                  <Badge variant={profile.isActive ? 'success' : 'error'}>
                    {profile.isActive ? t('client:dashboard.active') : t('client:dashboard.inactive')}
                  </Badge>
                </dd>
              </div>
              <div className="rounded-lg border border-brand-border bg-brand-background-elevated/30 p-4">
                <dt className="text-caption text-brand-text-muted">{t('client:dashboard.memberSince')}</dt>
                <dd className="mt-1 text-body font-medium text-brand-text">{formatDate(profile.createdAtUtc, locale)}</dd>
              </div>
              <div className="rounded-lg border border-brand-border bg-brand-background-elevated/30 p-4">
                <dt className="text-caption text-brand-text-muted">{t('client:dashboard.coachingLabel')}</dt>
                <dd className="mt-1 text-body font-medium text-brand-text">{t('client:dashboard.coachingValue')}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        {/* Subscription status */}
        <Card>
          <CardHeader>
            <h3 className="flex items-center gap-2 text-h4 text-brand-text">
              <CreditCard aria-hidden="true" className="size-5 text-brand-primary" />
              {t('phase2:client.title')}
            </h3>
            <p className="mt-1 text-body-small text-brand-text-secondary">{t('phase2:client.subtitle')}</p>
          </CardHeader>
          <CardContent>
            {subLoading ? (
              <div className="flex items-center gap-2 text-brand-text-secondary"><Spinner size="sm" /><span>{t('common:loading')}</span></div>
            ) : !current ? (
              <p className="text-body-small text-brand-text-secondary">{t('phase2:client.empty')}</p>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  <Badge variant={statusVariant(current.effectiveStatus)}>{t(`phase2:subscriptions.statuses.${current.effectiveStatus}`)}</Badge>
                  <Badge variant={payVariant(current.paymentStatus)}>{t(`phase2:subscriptions.paymentStatuses.${current.paymentStatus}`)}</Badge>
                </div>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between gap-3"><dt className="text-brand-text-muted">{t('phase2:client.plan')}</dt><dd className="text-brand-text font-medium">{current.planName}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-brand-text-muted">{t('phase2:client.endDate')}</dt><dd className="text-brand-text">{formatDate(current.endDate, locale)}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-brand-text-muted">{t('phase2:client.daysRemaining')}</dt><dd className="text-brand-text">{current.daysRemaining}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-brand-text-muted">{t('phase2:client.balance')}</dt><dd className="text-brand-text">{fmtMoney(current.balanceDue)}</dd></div>
                </dl>
                <Link to={routePaths.client.subscription} className="inline-flex items-center gap-2 text-label font-medium text-brand-primary hover:text-brand-primary-hover transition-colors">
                  {t('phase2:subscriptions.open')}
                  <ArrowRight aria-hidden="true" className="size-4 rtl:-scale-x-100" />
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* My workout */}
      <Card>
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-h4 text-brand-text">
              <Dumbbell aria-hidden="true" className="size-5 text-brand-primary" />
              {t('phase3:client.dashboard.title')}
            </h3>
            {workoutView?.plan?.updatedAtUtc && (
              <p className="mt-1 text-caption text-brand-text-muted">
                {t('phase3:client.dashboard.updatedAt', { date: formatDate(workoutView.plan.updatedAtUtc, locale) })}
              </p>
            )}
          </div>
          <Link
            to={routePaths.client.workout}
            className="inline-flex items-center gap-2 self-start rounded-md border border-brand-border px-4 py-2.5 text-label font-medium text-brand-text hover:bg-brand-surface-muted transition-colors"
          >
            {t('phase3:client.dashboard.open')}
            <ArrowRight aria-hidden="true" className="size-4 rtl:-scale-x-100" />
          </Link>
        </CardHeader>
        <CardContent>
          {workoutLoading ? (
            <div className="flex items-center gap-2 text-brand-text-secondary"><Spinner size="sm" /><span>{t('common:loading')}</span></div>
          ) : !workoutView || !workoutView.hasActivePlan || !workoutView.plan ? (
            <p className="text-body-small text-brand-text-secondary">{t('phase3:client.dashboard.noPlan')}</p>
          ) : (
            <div className="space-y-2">
              <p className="text-body font-medium text-brand-text break-words">
                {workoutView.todayDay
                  ? `${t('phase3:client.dashboard.todayWorkout')}: ${workoutView.todayDay.name}`
                  : t('phase3:client.dashboard.todayRest')}
              </p>
              <div className="flex flex-wrap gap-3 text-caption text-brand-text-secondary">
                {workoutView.todayDay && (
                  <span>{t('phase3:common.exerciseCount', { count: workoutView.todayDay.exercises.length })}</span>
                )}
                {nextDay && (
                  <span>
                    {t('phase3:client.dashboard.nextDay', {
                      day: `${t(`phase3:weekdays.${nextDay.weekday}`)} - ${nextDay.name}`,
                    })}
                  </span>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Profile completion */}
        <Card>
          <CardHeader>
            <h3 className="text-h4 text-brand-text">{t('client:dashboard.profileCompletion')}</h3>
            <p className="mt-1 text-body-small text-brand-text-secondary">{t('client:dashboard.profileCompletionDesc')}</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <span className="text-label font-semibold text-brand-text">{completion?.percentage ?? 0}%</span>
                <span className="text-caption text-brand-text-muted">
                  {t('client:dashboard.completedCount', { completed: completion?.completedCount ?? 0, total: completion?.totalCount ?? 0 })}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-brand-surface-muted" aria-hidden="true">
                <div className={`h-full rounded-full transition-all ${completionColor}`} style={{ width: `${completion?.percentage ?? 0}%` }} />
              </div>
            </div>

            <ul className="space-y-2">
              {(completion?.items ?? []).map((item) => (
                <li key={item.key} className="flex items-center gap-2 text-body-small">
                  {item.completed
                    ? <CheckCircle2 aria-hidden="true" className="size-4 shrink-0 text-success" />
                    : <Circle aria-hidden="true" className="size-4 shrink-0 text-brand-text-muted" />}
                  <span className={item.completed ? 'text-brand-text-secondary' : 'text-brand-text'}>{completionLabel(item.key)}</span>
                </li>
              ))}
            </ul>

            <Link
              to={routePaths.client.profile}
              className="inline-flex items-center gap-2 text-label font-medium text-brand-primary hover:text-brand-primary-hover transition-colors"
            >
              {t('client:dashboard.completeProfile')}
              <ArrowRight aria-hidden="true" className="size-4 rtl:-scale-x-100" />
            </Link>
          </CardContent>
        </Card>

        {/* Quick navigation */}
        <div className="lg:col-span-2">
          <div className="mb-3">
            <h3 className="text-h4 text-brand-text">{t('client:dashboard.quickAccess')}</h3>
            <p className="mt-1 text-body-small text-brand-text-secondary">{t('client:dashboard.quickAccessDesc')}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {quickLinks.map((item) => (
              <Link key={item.to} to={item.to} className="group rounded-xl border border-brand-border bg-brand-surface p-5 transition-colors hover:border-brand-border-strong hover:bg-brand-surface-elevated focus-visible:shadow-focus focus-visible:outline-none">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-brand-primary-subtle text-brand-primary">
                    <item.icon aria-hidden="true" className="size-5" />
                  </div>
                  <ArrowRight aria-hidden="true" className="size-4 text-brand-text-muted transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100" />
                </div>
                <p className="mt-4 text-label font-semibold text-brand-text">{item.label}</p>
                <p className="mt-1 text-caption text-brand-text-secondary">{item.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

