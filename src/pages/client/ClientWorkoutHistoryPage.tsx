import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronDown, ChevronUp, History, RefreshCw } from 'lucide-react'
import {
  Badge, Button, Card, CardContent, CardHeader, EmptyState, Select, Spinner,
} from '@/components/ui'
import { useFormatting } from '@/hooks/useFormatting'
import { getMyActivePlan, getMyExerciseProgress, getMyHistory } from '@/features/workouts/api'
import type {
  ClientWorkoutPlanView, ClientWorkoutSession, ExerciseProgress,
  PagedClientWorkoutSessions,
} from '@/features/workouts/types'

const WorkoutProgressionChart = lazy(() => import('@/features/workouts/WorkoutProgressionChart'))

export function ClientWorkoutHistoryPage() {
  const { t } = useTranslation(['phase3', 'common'])
  const { formatDate } = useFormatting()

  const [page, setPage] = useState(1)
  const [history, setHistory] = useState<PagedClientWorkoutSessions | null>(null)
  const [plan, setPlan] = useState<ClientWorkoutPlanView | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})

  const [selectedExercise, setSelectedExercise] = useState('')
  const [progress, setProgress] = useState<ExerciseProgress | null>(null)
  const [progressLoading, setProgressLoading] = useState(false)

  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true)
    setError(false)
    try {
      const [historyData, planData] = await Promise.all([
        getMyHistory({ page, pageSize: 10 }, signal),
        getMyActivePlan(signal),
      ])
      if (signal?.aborted) return
      setHistory(historyData)
      setPlan(planData)
    } catch {
      if (!signal?.aborted) setError(true)
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [page])

  useEffect(() => {
    const controller = new AbortController()
    queueMicrotask(() => { void load(controller.signal) })
    return () => controller.abort()
  }, [load])

  const exerciseNames = useMemo(() => {
    const names = new Set<string>()
    for (const day of plan?.days ?? []) {
      for (const ex of day.exercises) names.add(ex.exerciseName)
    }
    return [...names].sort((a, b) => a.localeCompare(b))
  }, [plan])

  const effectiveExercise = selectedExercise && exerciseNames.includes(selectedExercise)
    ? selectedExercise
    : exerciseNames[0] ?? ''

  useEffect(() => {
    if (!effectiveExercise) return
    const controller = new AbortController()
    queueMicrotask(() => { setProgressLoading(true) })
    void getMyExerciseProgress(effectiveExercise, controller.signal)
      .then((data) => { if (!controller.signal.aborted) setProgress(data) })
      .catch(() => { if (!controller.signal.aborted) setProgress(null) })
      .finally(() => { if (!controller.signal.aborted) setProgressLoading(false) })
    return () => controller.abort()
  }, [effectiveExercise])

  const exerciseNameById = useMemo(() => {
    const map = new Map<string, string>()
    for (const day of plan?.days ?? []) {
      for (const ex of day.exercises) map.set(ex.id, ex.exerciseName)
    }
    return map
  }, [plan])

  function renderSets(session: ClientWorkoutSession) {
    if (session.setLogs.length === 0) {
      return <p className="text-body-small text-brand-text-muted">{t('phase3:client.logging.noSetsYet')}</p>
    }
    const byExercise = new Map<string, typeof session.setLogs>()
    for (const log of session.setLogs) {
      const list = byExercise.get(log.dayExerciseId) ?? []
      list.push(log)
      byExercise.set(log.dayExerciseId, list)
    }
    return (
      <div className="space-y-3 rounded-lg border border-brand-border-subtle bg-brand-background-elevated/40 p-3">
        {[...byExercise.entries()].map(([dayExerciseId, logs]) => (
          <div key={dayExerciseId}>
            <p className="text-label font-semibold text-brand-text">
              {exerciseNameById.get(dayExerciseId) ?? t('phase3:client.history.exerciseFallback')}
            </p>
            <ul className="mt-1 space-y-1 text-body-small text-brand-text-secondary">
              {logs.sort((a, b) => a.setNumber - b.setNumber).map((log) => (
                <li key={log.id}>
                  {t('phase3:client.logging.set', { number: log.setNumber })}:
                  {' '}
                  {[
                    log.weightKg !== null ? `${log.weightKg} kg` : null,
                    log.reps !== null ? `${log.reps} ${t('phase3:client.repsLabel')}` : null,
                    log.durationSeconds !== null ? `${log.durationSeconds}s` : null,
                    log.rpe !== null ? `RPE ${log.rpe}` : null,
                  ].filter(Boolean).join(' · ') || '-'}
                </li>
              ))}
            </ul>
          </div>
        ))}
        {session.clientNotes && (
          <p className="whitespace-pre-wrap text-body-small text-brand-text-secondary">
            {t('phase3:client.notesLabel')}: {session.clientNotes}
          </p>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-overline uppercase tracking-[0.14em] text-brand-primary">
          {t('phase3:client.title')}
        </p>
        <h1 className="text-h2 text-brand-text">{t('phase3:client.history.title')}</h1>
        <p className="mt-1 text-body-small text-brand-text-secondary">
          {t('phase3:client.history.subtitle')}
        </p>
      </div>

      {/* Progression chart (lazy recharts) */}
      <Card>
        <CardHeader><h2 className="text-h4 text-brand-text">{t('phase3:client.history.progressionTitle')}</h2></CardHeader>
        <CardContent className="space-y-3">
          {exerciseNames.length > 0 ? (
            <Select
              label={t('phase3:client.history.exerciseSelect')}
              value={effectiveExercise}
              onChange={(e) => setSelectedExercise(e.target.value)}
              options={exerciseNames.map((name) => ({ value: name, label: name }))}
            />
          ) : null}
          {progressLoading ? (
            <div className="flex items-center gap-2 py-4 text-brand-text-secondary">
              <Spinner size="sm" />
              <span>{t('common:loading')}</span>
            </div>
          ) : (
            <Suspense fallback={<Spinner size="sm" />}>
              <WorkoutProgressionChart
                points={effectiveExercise ? progress?.points ?? [] : []}
                dateLabel={t('phase3:client.history.date')}
                weightLabel={t('phase3:client.history.maxWeight')}
                volumeLabel={t('phase3:client.history.totalVolume')}
                emptyLabel={t('phase3:client.history.noProgress')}
              />
            </Suspense>
          )}
        </CardContent>
      </Card>

      {/* Session history */}
      <Card>
        <CardHeader><h2 className="text-h4 text-brand-text">{t('phase3:client.history.sessionsTitle')}</h2></CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center gap-2 py-6 text-brand-text-secondary">
              <Spinner size="sm" />
              <span>{t('common:loading')}</span>
            </div>
          ) : error ? (
            <EmptyState
              icon={<RefreshCw />}
              title={t('phase3:client.history.loadError')}
              action={<Button variant="outline" onClick={() => void load()}>{t('common:retry')}</Button>}
            />
          ) : !history || history.items.length === 0 ? (
            <EmptyState
              icon={<History />}
              title={t('phase3:client.history.emptyTitle')}
              description={t('phase3:client.history.emptyDesc')}
            />
          ) : (
            <div className="space-y-3">
              {history.items.map((session) => (
                <div key={session.id} className="rounded-lg border border-brand-border-subtle p-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-medium text-brand-text">{formatDate(session.sessionDate)}</p>
                      <p className="text-caption text-brand-text-secondary">
                        {session.dayName} · {t('phase3:client.history.setsCount', { count: session.setLogs.length })}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={session.status === 'Completed' ? 'success' : 'warning'}>
                        {t(`phase3:sessionStatuses.${session.status}`)}
                      </Badge>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        aria-expanded={Boolean(expanded[session.id])}
                        onClick={() => setExpanded((prev) => ({ ...prev, [session.id]: !prev[session.id] }))}
                        leadingIcon={expanded[session.id]
                          ? <ChevronUp className="size-4" />
                          : <ChevronDown className="size-4" />}
                      >
                        {expanded[session.id]
                          ? t('phase3:client.history.collapse')
                          : t('phase3:client.history.expand')}
                      </Button>
                    </div>
                  </div>
                  {expanded[session.id] && <div className="mt-3">{renderSets(session)}</div>}
                </div>
              ))}
              {history.totalPages > 1 && (
                <div className="flex items-center justify-between gap-3 border-t border-brand-border pt-3">
                  <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                    {t('common:previous')}
                  </Button>
                  <span className="text-caption text-brand-text-muted">{page} / {history.totalPages}</span>
                  <Button size="sm" variant="outline" disabled={page >= history.totalPages} onClick={() => setPage((p) => p + 1)}>
                    {t('common:next')}
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
