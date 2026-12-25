import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  AlertTriangle, CalendarDays, Copy, ExternalLink, Pencil, Plus,
  RefreshCw, SlidersHorizontal,
} from 'lucide-react'
import {
  Badge, Button, Card, CardContent, CardHeader, Dialog, EmptyState,
  Select, Spinner, useToast,
} from '@/components/ui'
import { useFormatting } from '@/hooks/useFormatting'
import { listClientSubscriptions } from '@/features/subscriptions/api'
import { listClients } from '@/features/clients/api'
import { toWorkoutBuilder } from '@/routes/routePaths'
import {
  copyPlanToClient, getClientExerciseProgress, getPlan, listClientPlans,
  listClientSessions, listTemplates, updatePlanStatus,
} from './api'
import type {
  ClientWorkoutPlan, ClientWorkoutPlanListItem, ExerciseProgress,
  PlanStatus, WorkoutSession, WorkoutTemplateListItem,
} from './types'

const WorkoutProgressionChart = lazy(() => import('./WorkoutProgressionChart'))

type ClientWorkoutSectionProps = {
  readonly clientId: string
  readonly clientName: string
}

export function ClientWorkoutSection({ clientId, clientName }: ClientWorkoutSectionProps) {
  const { t } = useTranslation(['phase3', 'common'])
  const { formatDate } = useFormatting()
  const navigate = useNavigate()
  const toast = useToast()

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [noActiveSubscription, setNoActiveSubscription] = useState(false)
  const [activePlan, setActivePlan] = useState<ClientWorkoutPlan | null>(null)
  const [plans, setPlans] = useState<ClientWorkoutPlanListItem[]>([])
  const [sessions, setSessions] = useState<WorkoutSession[]>([])

  const [templatePickerOpen, setTemplatePickerOpen] = useState(false)
  const [templates, setTemplates] = useState<WorkoutTemplateListItem[]>([])
  const [templatesLoading, setTemplatesLoading] = useState(false)
  const [selectedTemplateId, setSelectedTemplateId] = useState('')

  const [statusOpen, setStatusOpen] = useState(false)
  const [newStatus, setNewStatus] = useState<PlanStatus>('Completed')
  const [busy, setBusy] = useState(false)

  const [copyOpen, setCopyOpen] = useState(false)
  const [copyTargets, setCopyTargets] = useState<Array<{ id: string; fullName: string }>>([])
  const [copyTargetId, setCopyTargetId] = useState('')

  const [selectedExercise, setSelectedExercise] = useState('')
  const [progress, setProgress] = useState<ExerciseProgress | null>(null)
  const [progressLoading, setProgressLoading] = useState(false)

  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true)
    setError(false)
    try {
      const [subs, planPage, sessionPage] = await Promise.all([
        listClientSubscriptions(clientId),
        listClientPlans(clientId, { page: 1, pageSize: 20 }),
        listClientSessions(clientId, { page: 1, pageSize: 8 }),
      ])
      if (signal?.aborted) return
      setNoActiveSubscription(!subs.some((s) => s.effectiveStatus === 'Active'))
      setPlans(planPage.items)
      setSessions(sessionPage.items)
      const activeListItem = planPage.items.find((p) => p.status === 'Active')
      if (activeListItem) {
        try {
          const fullPlan = await getPlan(activeListItem.id, signal)
          if (!signal?.aborted) setActivePlan(fullPlan)
        } catch {
          if (!signal?.aborted) setActivePlan(null)
        }
      } else {
        setActivePlan(null)
      }
    } catch {
      if (!signal?.aborted) setError(true)
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [clientId])

  useEffect(() => {
    const controller = new AbortController()
    queueMicrotask(() => { void load(controller.signal) })
    return () => controller.abort()
  }, [load])

  const exerciseNames = useMemo(() => {
    const names = new Set<string>()
    for (const session of sessions) {
      for (const log of session.setLogs) {
        const name = activePlan?.days
          .flatMap((d) => d.exercises)
          .find((e) => e.id === log.dayExerciseId)?.exerciseName
        if (name) names.add(name)
      }
    }
    for (const day of activePlan?.days ?? []) {
      for (const ex of day.exercises) names.add(ex.exerciseName)
    }
    return [...names].sort((a, b) => a.localeCompare(b))
  }, [activePlan, sessions])

  const effectiveExercise = selectedExercise && exerciseNames.includes(selectedExercise)
    ? selectedExercise
    : exerciseNames[0] ?? ''

  useEffect(() => {
    if (!effectiveExercise) return
    const controller = new AbortController()
    queueMicrotask(() => { setProgressLoading(true) })
    void getClientExerciseProgress(clientId, effectiveExercise, controller.signal)
      .then((data) => { if (!controller.signal.aborted) setProgress(data) })
      .catch(() => { if (!controller.signal.aborted) setProgress(null) })
      .finally(() => { if (!controller.signal.aborted) setProgressLoading(false) })
    return () => controller.abort()
  }, [clientId, effectiveExercise])

  async function openTemplatePicker() {
    setSelectedTemplateId('')
    setTemplatePickerOpen(true)
    setTemplatesLoading(true)
    try {
      const data = await listTemplates({ pageSize: 100 })
      setTemplates(data.items.filter((item) => item.isActive))
    } catch {
      setTemplates([])
    } finally {
      setTemplatesLoading(false)
    }
  }

  function useSelectedTemplate() {
    const template = templates.find((item) => item.id === selectedTemplateId)
    if (!template) return
    setTemplatePickerOpen(false)
    navigate(toWorkoutBuilder({ mode: 'plan', clientId, templateId: template.id }))
  }

  async function onChangeStatus() {
    if (!activePlan || busy) return
    setBusy(true)
    try {
      await updatePlanStatus(activePlan.id, newStatus)
      toast.notify({ variant: 'success', message: t('phase3:profile.statusSuccess') })
      setStatusOpen(false)
      await load()
    } catch {
      toast.notify({ variant: 'error', message: t('phase3:profile.loadError') })
    } finally {
      setBusy(false)
    }
  }

  async function openCopyDialog() {
    setCopyTargetId('')
    setCopyOpen(true)
    try {
      const data = await listClients({ page: 1, pageSize: 100 })
      setCopyTargets(data.items.filter((c) => c.id !== clientId).map((c) => ({ id: c.id, fullName: c.fullName })))
    } catch {
      setCopyTargets([])
    }
  }

  async function onCopyPlan() {
    if (!activePlan || !copyTargetId || busy) return
    setBusy(true)
    try {
      await copyPlanToClient(activePlan.id, copyTargetId)
      toast.notify({ variant: 'success', message: t('phase3:profile.copySuccess') })
      setCopyOpen(false)
    } catch {
      toast.notify({ variant: 'error', message: t('phase3:profile.loadError') })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-h4 text-brand-text">{t('phase3:profile.title')}</h2>
            <p className="mt-1 text-body-small text-brand-text-secondary">{clientName}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => void openTemplatePicker()} leadingIcon={<Copy className="size-4" />}>
              {t('phase3:profile.assignFromTemplate')}
            </Button>
            <Button
              onClick={() => navigate(toWorkoutBuilder({ mode: 'plan', clientId }))}
              leadingIcon={<Plus className="size-4" />}
            >
              {t('phase3:profile.buildFromScratch')}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {noActiveSubscription && (
            <div className="flex items-start gap-2 rounded-lg border border-warning-border bg-warning-background p-3 text-body-small text-warning-text" role="status">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{t('phase3:profile.noSubscriptionWarning')}</span>
            </div>
          )}

          {loading ? (
            <div className="flex items-center gap-2 py-6 text-brand-text-secondary">
              <Spinner size="sm" />
              <span>{t('common:loading')}</span>
            </div>
          ) : error ? (
            <EmptyState
              icon={<RefreshCw />}
              title={t('phase3:profile.loadError')}
              action={<Button variant="outline" onClick={() => void load()}>{t('common:retry')}</Button>}
            />
          ) : !activePlan ? (
            <EmptyState
              icon={<CalendarDays />}
              title={t('phase3:profile.noActivePlan')}
              description={t('phase3:profile.noActivePlanDesc')}
            />
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-brand-border bg-brand-background-elevated/50 p-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-h5 text-brand-text">{activePlan.name}</h3>
                    <Badge variant={activePlan.status === 'Active' ? 'success' : 'neutral'}>
                      {t(`phase3:planStatuses.${activePlan.status}`)}
                    </Badge>
                  </div>
                  <p className="text-caption text-brand-text-secondary">
                    {activePlan.endDate
                      ? t('phase3:profile.planPeriod', {
                          start: formatDate(activePlan.startDate),
                          end: formatDate(activePlan.endDate),
                        })
                      : t('phase3:profile.planStarted', { start: formatDate(activePlan.startDate) })}
                  </p>
                  <p className="text-caption text-brand-text-muted">
                    {t('phase3:common.dayCount', { count: activePlan.days.length })}
                    {' · '}
                    {t('phase3:common.exerciseCount', {
                      count: activePlan.days.reduce((sum, d) => sum + d.exercises.length, 0),
                    })}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => navigate(toWorkoutBuilder({ mode: 'plan', planId: activePlan.id }))}
                    leadingIcon={<Pencil className="size-4" />}
                  >
                    {t('phase3:profile.editPlan')}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => { setNewStatus('Completed'); setStatusOpen(true) }}
                    leadingIcon={<SlidersHorizontal className="size-4" />}
                  >
                    {t('phase3:profile.changeStatus')}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => void openCopyDialog()}
                    leadingIcon={<Copy className="size-4" />}
                  >
                    {t('phase3:profile.copyToClient')}
                  </Button>
                </div>
              </div>

              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {activePlan.days.map((day) => (
                  <div key={day.id} className="rounded-lg border border-brand-border-subtle p-3 text-body-small">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-brand-text">{day.name}</span>
                      {day.weekday && <Badge variant="neutral">{t(`phase3:weekdays.${day.weekday}`)}</Badge>}
                    </div>
                    <p className="mt-1 text-caption text-brand-text-muted">
                      {t('phase3:common.exerciseCount', { count: day.exercises.length })}
                    </p>
                    {day.exercises.length > 0 && (
                      <ul className="mt-2 space-y-1.5 border-t border-brand-border-subtle pt-2">
                        {day.exercises.map((exercise) => (
                          <li key={exercise.id} className="flex flex-wrap items-center justify-between gap-2">
                            <span className="min-w-0 break-words text-brand-text-secondary">{exercise.exerciseName}</span>
                            {exercise.videoUrl && (
                              <a
                                href={exercise.videoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`${t('phase3:common.videoLink')} - ${exercise.exerciseName} (${t('phase3:common.openInNewTab')})`}
                                className="inline-flex min-h-8 items-center gap-1 text-caption font-medium text-brand-primary hover:underline"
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
                ))}
              </div>
              {activePlan.description && (
                <p className="whitespace-pre-wrap text-body-small text-brand-text-secondary">{activePlan.description}</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><h3 className="text-h5 text-brand-text">{t('phase3:profile.recentSessions')}</h3></CardHeader>
          <CardContent>
            {sessions.length === 0 ? (
              <p className="text-body-small text-brand-text-muted">{t('phase3:profile.noRecentSessions')}</p>
            ) : (
              <ul className="divide-y divide-brand-border-subtle">
                {sessions.map((session) => (
                  <li key={session.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-body-small">
                    <div>
                      <p className="font-medium text-brand-text">{formatDate(session.sessionDate)}</p>
                      <p className="text-caption text-brand-text-secondary">
                        {session.dayName} · {t('phase3:profile.sessionSets', { count: session.setLogs.length })}
                      </p>
                    </div>
                    <Badge variant={session.status === 'Completed' ? 'success' : 'warning'}>
                      {t(`phase3:sessionStatuses.${session.status}`)}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><h3 className="text-h5 text-brand-text">{t('phase3:profile.progression')}</h3></CardHeader>
          <CardContent className="space-y-3">
            {exerciseNames.length > 0 ? (
              <Select
                label={t('phase3:profile.progressionPickExercise')}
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
                  emptyLabel={t('phase3:profile.noProgressData')}
                />
              </Suspense>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><h3 className="text-h5 text-brand-text">{t('phase3:profile.planHistory')}</h3></CardHeader>
        <CardContent>
          {plans.length === 0 ? (
            <p className="text-body-small text-brand-text-muted">{t('phase3:profile.noPlanHistory')}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-body-small">
                <thead>
                  <tr className="border-b border-brand-border text-brand-text-muted">
                    <th className="py-2 pe-3 text-start">{t('phase3:common.name')}</th>
                    <th className="py-2 pe-3 text-start">{t('phase3:common.startDate')}</th>
                    <th className="py-2 pe-3 text-start">{t('phase3:common.status')}</th>
                    <th className="py-2 text-end">{t('phase3:common.actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {plans.map((plan) => (
                    <tr key={plan.id} className="border-b border-brand-border-subtle">
                      <td className="py-2 pe-3 font-medium text-brand-text">{plan.name}</td>
                      <td className="py-2 pe-3 text-brand-text-secondary">{formatDate(plan.startDate)}</td>
                      <td className="py-2 pe-3">
                        <Badge variant={plan.status === 'Active' ? 'success' : 'neutral'}>
                          {t(`phase3:planStatuses.${plan.status}`)}
                        </Badge>
                      </td>
                      <td className="py-2 text-end">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => navigate(toWorkoutBuilder({ mode: 'plan', planId: plan.id }))}
                          leadingIcon={<Pencil className="size-3.5" />}
                        >
                          {t('phase3:profile.editPlan')}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Assign from template */}
      <Dialog
        open={templatePickerOpen}
        onClose={() => setTemplatePickerOpen(false)}
        title={t('phase3:profile.templatePickerTitle')}
        description={t('phase3:profile.templatePickerDesc')}
        size="md"
        footer={(
          <>
            <Button variant="secondary" onClick={() => setTemplatePickerOpen(false)}>{t('common:cancel')}</Button>
            <Button disabled={!selectedTemplateId} onClick={useSelectedTemplate}>
              {t('phase3:profile.useTemplate')}
            </Button>
          </>
        )}
      >
        {templatesLoading ? (
          <div className="flex items-center gap-2 py-4 text-brand-text-secondary">
            <Spinner size="sm" />
            <span>{t('common:loading')}</span>
          </div>
        ) : templates.length === 0 ? (
          <p className="text-body-small text-brand-text-muted">{t('phase3:profile.noActiveTemplates')}</p>
        ) : (
          <Select
            label={t('phase3:profile.chooseTemplate')}
            value={selectedTemplateId}
            onChange={(e) => setSelectedTemplateId(e.target.value)}
            options={[
              { value: '', label: t('phase3:profile.progressionPickExercise') },
              ...templates.map((item) => ({ value: item.id, label: item.name })),
            ]}
          />
        )}
      </Dialog>

      {/* Change status */}
      <Dialog
        open={statusOpen}
        onClose={() => { if (!busy) setStatusOpen(false) }}
        title={t('phase3:profile.statusDialogTitle')}
        description={t('phase3:profile.statusDialogDesc')}
        size="sm"
        footer={(
          <>
            <Button variant="secondary" disabled={busy} onClick={() => setStatusOpen(false)}>{t('common:cancel')}</Button>
            <Button loading={busy} disabled={busy} onClick={() => void onChangeStatus()}>{t('common:save')}</Button>
          </>
        )}
      >
        <Select
          label={t('phase3:common.status')}
          value={newStatus}
          onChange={(e) => setNewStatus(e.target.value as PlanStatus)}
          options={(['Active', 'Completed', 'Archived'] as const).map((status) => ({
            value: status,
            label: t(`phase3:planStatuses.${status}`),
          }))}
        />
      </Dialog>

      {/* Copy to another client */}
      <Dialog
        open={copyOpen}
        onClose={() => { if (!busy) setCopyOpen(false) }}
        title={t('phase3:profile.copyDialogTitle')}
        description={t('phase3:profile.copyDialogDesc')}
        size="sm"
        footer={(
          <>
            <Button variant="secondary" disabled={busy} onClick={() => setCopyOpen(false)}>{t('common:cancel')}</Button>
            <Button loading={busy} disabled={!copyTargetId || busy} onClick={() => void onCopyPlan()}>
              {t('phase3:profile.copyConfirm')}
            </Button>
          </>
        )}
      >
        {copyTargets.length === 0 ? (
          <p className="text-body-small text-brand-text-muted">{t('phase3:profile.loadError')}</p>
        ) : (
          <Select
            label={t('phase3:profile.copySelectClient')}
            value={copyTargetId}
            onChange={(e) => setCopyTargetId(e.target.value)}
            options={[
              { value: '', label: t('phase3:profile.copySelectClient') },
              ...copyTargets.map((item) => ({ value: item.id, label: item.fullName })),
            ]}
          />
        )}
      </Dialog>
    </div>
  )
}
