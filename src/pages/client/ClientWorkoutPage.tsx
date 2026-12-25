import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  ArrowRight, CalendarDays, ExternalLink, History, Play, Plus, RefreshCw,
} from 'lucide-react'
import {
  Badge, Button, Card, CardContent, CardHeader, Dialog, EmptyState,
  Input, Select, Spinner, useToast,
} from '@/components/ui'
import { WhatsAppLink } from '@/components/common/public/WhatsAppLink'
import { useFormatting } from '@/hooks/useFormatting'
import { ApiError } from '@/lib/api/client'
import { firstApiError } from '@/lib/api/fieldErrors'
import {
  egyptWeekday, getMyTodayWorkout, localIsoDate, shiftIsoDate, startMySession,
} from '@/features/workouts/api'
import type { ClientTodayWorkout, ClientWorkoutSession } from '@/features/workouts/types'
import { WorkoutSessionLogger } from '@/features/workouts/WorkoutSessionLogger'
import { routePaths } from '@/routes/routePaths'

export function ClientWorkoutPage() {
  const { t } = useTranslation(['phase3', 'common'])
  const { formatDate } = useFormatting()
  const toast = useToast()

  const [data, setData] = useState<ClientTodayWorkout | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [starting, setStarting] = useState(false)
  const [backfillOpen, setBackfillOpen] = useState(false)
  const [backfillDate, setBackfillDate] = useState(localIsoDate())
  const [backfillDayId, setBackfillDayId] = useState('')
  const [backfillError, setBackfillError] = useState<string | null>(null)

  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true)
    setError(false)
    try {
      const result = await getMyTodayWorkout(signal)
      if (!signal?.aborted) setData(result)
    } catch {
      if (!signal?.aborted) setError(true)
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    queueMicrotask(() => { void load(controller.signal) })
    return () => controller.abort()
  }, [load])

  function onSessionUpdated(updated: ClientWorkoutSession) {
    setData((prev) => prev ? { ...prev, todaySession: updated } : prev)
  }

  async function onStartToday() {
    if (!data?.todayDay || starting) return
    setStarting(true)
    try {
      const session = await startMySession(data.todayDay.id)
      onSessionUpdated(session)
    } catch (err) {
      toast.notify({
        variant: 'error',
        message: err instanceof ApiError ? firstApiError(err.payload) ?? t('phase3:client.loadError') : t('phase3:client.loadError'),
      })
    } finally {
      setStarting(false)
    }
  }

  function openBackfill() {
    const today = localIsoDate()
    setBackfillDate(today)
    const weekday = egyptWeekday(new Date(`${today}T00:00:00`))
    const matching = data?.plan?.days.find((d) => d.weekday === weekday)
    setBackfillDayId(matching?.id ?? data?.plan?.days[0]?.id ?? '')
    setBackfillError(null)
    setBackfillOpen(true)
  }

  async function onStartBackfill(e: FormEvent) {
    e.preventDefault()
    if (!backfillDayId || starting || !data) return
    setStarting(true)
    setBackfillError(null)
    try {
      await startMySession(backfillDayId, backfillDate)
      setBackfillOpen(false)
      toast.notify({ variant: 'success', message: t('phase3:client.logging.backfillSuccess') })
      await load()
    } catch (err) {
      if (err instanceof ApiError && err.status === 400) {
        setBackfillError(firstApiError(err.payload) ?? t('phase3:client.logging.inputError'))
      } else {
        setBackfillError(t('phase3:client.loadError'))
      }
    } finally {
      setStarting(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-overline uppercase tracking-[0.14em] text-brand-primary">
            {t('phase3:client.weekPlan')}
          </p>
          <h1 className="text-h2 text-brand-text">{t('phase3:client.title')}</h1>
        </div>
        {data?.plan && (
          <p className="text-caption text-brand-text-muted">
            {t('phase3:client.updatedIndicator', { date: formatDate(data.plan.updatedAtUtc) })}
          </p>
        )}
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-10 text-brand-text-secondary">
          <Spinner size="sm" />
          <span>{t('common:loading')}</span>
        </div>
      ) : error ? (
        <EmptyState
          icon={<RefreshCw />}
          title={t('phase3:client.loadError')}
          action={<Button variant="outline" onClick={() => void load()}>{t('common:retry')}</Button>}
        />
      ) : !data || !data.hasActivePlan || !data.plan ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={<CalendarDays />}
              title={t('phase3:client.noPlanTitle')}
              description={t('phase3:client.noPlanDesc')}
              action={(
                <WhatsAppLink
                  label={t('phase3:client.contactCoach')}
                  message={t('phase3:client.noPlanWhatsappMessage')}
                />
              )}
            />
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Plan overview */}
          <Card>
            <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-h4 text-brand-text">{t('phase3:client.planOverview')}</h2>
                <p className="mt-1 text-body-small text-brand-text-secondary">{data.plan.name}</p>
              </div>
              <Link
                to={routePaths.client.workoutHistory}
                className="inline-flex min-h-10 items-center gap-2 text-body-small font-medium text-brand-primary hover:underline"
              >
                <History className="size-4" aria-hidden="true" />
                {t('phase3:client.viewHistory')}
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-caption text-brand-text-secondary">
                {data.plan.endDate
                  ? t('phase3:client.planPeriod', {
                      start: formatDate(data.plan.startDate),
                      end: formatDate(data.plan.endDate),
                    })
                  : t('phase3:client.planStarted', { start: formatDate(data.plan.startDate) })}
              </p>
              {data.plan.description && (
                <p className="whitespace-pre-wrap text-body-small text-brand-text">{data.plan.description}</p>
              )}
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {data.plan.days.map((day) => {
                  const isToday = data.todayDay?.id === day.id
                  return (
                    <div
                      key={day.id}
                      className={
                        isToday
                          ? 'rounded-lg border-2 border-brand-primary bg-brand-primary/5 p-3'
                          : 'rounded-lg border border-brand-border-subtle p-3'
                      }
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        {day.weekday && (
                          <Badge variant={isToday ? 'brand' : 'neutral'}>
                            {t(`phase3:weekdays.${day.weekday}`)}
                          </Badge>
                        )}
                        {isToday && <Badge variant="success">{t('phase3:client.todayLabel')}</Badge>}
                      </div>
                      <p className="mt-1.5 font-medium text-brand-text break-words">{day.name}</p>
                      <p className="mt-1 text-caption text-brand-text-muted">
                        {t('phase3:common.exerciseCount', { count: day.exercises.length })}
                      </p>
                      {day.exercises.length > 0 && (
                        <ul className="mt-2 space-y-1.5 border-t border-brand-border-subtle pt-2 text-caption">
                          {day.exercises.map((exercise) => (
                            <li key={exercise.id} className="flex flex-wrap items-center justify-between gap-2">
                              <span className="min-w-0 break-words text-brand-text-secondary">{exercise.exerciseName}</span>
                              {exercise.videoUrl && (
                                <a
                                  href={exercise.videoUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label={`${t('phase3:client.videoLink')} - ${exercise.exerciseName} (${t('phase3:common.openInNewTab')})`}
                                  className="inline-flex min-h-8 items-center gap-1 font-medium text-brand-primary hover:underline"
                                >
                                  <ExternalLink className="size-3.5" aria-hidden="true" />
                                  {t('phase3:common.videoLink')}
                                </a>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* Today's workout / start / rest day */}
          {data.todaySession && data.todayDay ? (
            <WorkoutSessionLogger
              session={data.todaySession}
              day={data.todayDay}
              lastSetValues={data.lastSetValues}
              onUpdated={onSessionUpdated}
            />
          ) : data.todayDay ? (
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-h4 text-brand-text">{t('phase3:client.todayTitle')}</h2>
                  <Badge variant="brand">{t(`phase3:weekdays.${data.weekday}`)}</Badge>
                </div>
                <p className="mt-1 text-body-small text-brand-text-secondary">{data.todayDay.name}</p>
              </CardHeader>
              <CardContent className="space-y-4">
                {data.todayDay.notes && (
                  <p className="whitespace-pre-wrap text-body-small text-brand-text-secondary">{data.todayDay.notes}</p>
                )}
                <ul className="divide-y divide-brand-border-subtle rounded-lg border border-brand-border">
                  {data.todayDay.exercises.map((exercise) => (
                    <li key={exercise.id} className="flex flex-wrap items-center justify-between gap-2 p-3 text-body-small">
                      <div className="min-w-0">
                        <p className="font-medium text-brand-text break-words">{exercise.exerciseName}</p>
                        <p className="text-caption text-brand-text-secondary">
                          {exercise.sets} × {exercise.repsMin ?? exercise.durationSeconds ?? '-'}
                          {exercise.restSeconds !== null && ` · ${t('phase3:common.restHint', { seconds: exercise.restSeconds })}`}
                        </p>
                      </div>
                      {exercise.videoUrl && (
                        <a
                          href={exercise.videoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-10 items-center gap-1 text-caption font-medium text-brand-primary hover:underline"
                        >
                          <ExternalLink className="size-3.5" aria-hidden="true" />
                          {t('phase3:client.videoLink')}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
                <Button
                  type="button"
                  size="lg"
                  className="min-h-12 w-full sm:w-auto"
                  loading={starting}
                  disabled={starting}
                  onClick={() => void onStartToday()}
                  leadingIcon={<Play className="size-5" />}
                >
                  {t('phase3:client.startSession')}
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent>
                <EmptyState
                  icon={<CalendarDays />}
                  title={t('phase3:client.restDay')}
                  description={t('phase3:client.restDayDesc')}
                />
              </CardContent>
            </Card>
          )}

          {/* 14-day backfill, only when there is no active session with unsaved sets */}
          {!data.todaySession && data.plan.days.length > 0 && (
            <Card>
              <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-body-small text-brand-text-secondary">
                  {t('phase3:client.logging.back14DaysHint')}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  className="min-h-11"
                  onClick={openBackfill}
                  leadingIcon={<Plus className="size-4" />}
                >
                  {t('phase3:client.logging.backfillTitle')}
                </Button>
              </CardContent>
            </Card>
          )}
        </>
      )}

      <Dialog
        open={backfillOpen}
        onClose={() => { if (!starting) setBackfillOpen(false) }}
        title={t('phase3:client.logging.backfillTitle')}
        description={t('phase3:client.logging.backfillDesc')}
        size="sm"
        footer={(
          <>
            <Button variant="secondary" disabled={starting} onClick={() => setBackfillOpen(false)}>
              {t('common:cancel')}
            </Button>
            <Button type="submit" form="backfill-form" loading={starting} disabled={starting || !backfillDayId}>
              {t('phase3:client.logging.startBackfill')}
            </Button>
          </>
        )}
      >
        <form id="backfill-form" onSubmit={onStartBackfill} className="space-y-3" noValidate>
          {backfillError && <p className="text-body-small text-error-text" role="alert">{backfillError}</p>}
          {data && (
            <Input
              label={t('phase3:client.logging.selectDate')}
              type="date"
              value={backfillDate}
              onChange={(e) => setBackfillDate(e.target.value)}
              min={shiftIsoDate(data.today, -14)}
              max={data.today}
              required
            />
          )}
          <Select
            label={t('phase3:profile.dayLabel')}
            value={backfillDayId}
            onChange={(e) => setBackfillDayId(e.target.value)}
            options={(data?.plan?.days ?? []).map((day) => ({
              value: day.id,
              label: day.weekday ? `${t(`phase3:weekdays.${day.weekday}`)} - ${day.name}` : day.name,
            }))}
          />
        </form>
      </Dialog>
    </div>
  )
}
