import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  AlertTriangle, Check, ExternalLink, Plus, RefreshCw, Trash2,
} from 'lucide-react'
import {
  Badge, Button, Card, CardContent, CardHeader, Dialog, Input, Textarea, useToast,
} from '@/components/ui'
import { ApiError } from '@/lib/api/client'
import { apiFieldErrors, firstApiError } from '@/lib/api/fieldErrors'
import { completeMySession, deleteMySetLog, upsertMySessionSets } from './api'
import { nextKey } from './builderForm'
import type {
  ClientLastSetValue, ClientWorkoutSession, PlanDay, PlanExercise,
} from './types'
import { useUnsavedChangesGuard } from './useUnsavedChangesGuard'

type SetStatus = 'empty' | 'saved' | 'dirty' | 'saving' | 'error'

type SetRow = {
  key: string
  id?: string
  dayExerciseId: string
  setNumber: number
  weightKg: string
  reps: string
  durationSeconds: string
  rpe: string
  status: SetStatus
}

type WorkoutSessionLoggerProps = {
  readonly session: ClientWorkoutSession
  readonly day: PlanDay
  readonly lastSetValues: ClientLastSetValue[]
  readonly onUpdated: (session: ClientWorkoutSession) => void
}

function fmtNumber(value: number | null | undefined): string {
  if (value === null || value === undefined) return ''
  return String(value)
}

function parseDecimal(value: string): number | null {
  const trimmed = value.trim()
  if (!trimmed) return null
  const n = Number(trimmed)
  return Number.isFinite(n) && n >= 0 && n <= 1000 ? n : null
}

function parseInteger(value: string, min: number, max: number): number | null {
  const trimmed = value.trim()
  if (!trimmed) return null
  const n = Number(trimmed)
  return Number.isInteger(n) && n >= min && n <= max ? n : null
}

function buildRows(
  session: ClientWorkoutSession,
  exercises: PlanExercise[],
  lastSetValues: ClientLastSetValue[],
): SetRow[] {
  const rows: SetRow[] = []
  for (const exercise of exercises) {
    const existing = session.setLogs
      .filter((log) => log.dayExerciseId === exercise.id)
      .sort((a, b) => a.setNumber - b.setNumber)
    const last = lastSetValues.find((item) => item.dayExerciseId === exercise.id)
    const count = Math.max(exercise.sets, ...existing.map((log) => log.setNumber), 0)
    for (let setNumber = 1; setNumber <= count; setNumber += 1) {
      const log = existing.find((item) => item.setNumber === setNumber)
      const prefilled = !log && Boolean(
        last && (last.weightKg !== null || last.reps !== null || last.durationSeconds !== null || last.rpe !== null),
      )
      rows.push({
        key: `${exercise.id}:${setNumber}`,
        id: log?.id,
        dayExerciseId: exercise.id,
        setNumber,
        weightKg: fmtNumber(log ? log.weightKg : last?.weightKg),
        reps: fmtNumber(log ? log.reps : last?.reps),
        durationSeconds: fmtNumber(log ? log.durationSeconds : last?.durationSeconds),
        rpe: fmtNumber(log ? log.rpe : last?.rpe),
        status: log ? 'saved' : prefilled ? 'dirty' : 'empty',
      })
    }
  }
  return rows
}

function valuesMatch(a: SetRow, b: SetRow): boolean {
  return a.weightKg === b.weightKg && a.reps === b.reps &&
    a.durationSeconds === b.durationSeconds && a.rpe === b.rpe
}

type ExerciseGrouping =
  | { kind: 'single'; key: string; exercises: PlanExercise[] }
  | { kind: 'superset'; key: string; label: string; exercises: PlanExercise[] }

function groupExercises(exercises: PlanExercise[], supersetLabel: (group: string) => string): ExerciseGrouping[] {
  const groups: ExerciseGrouping[] = []
  let i = 0
  while (i < exercises.length) {
    const group = exercises[i].supersetGroup?.trim()
    if (group) {
      const members = [exercises[i]]
      let j = i + 1
      while (j < exercises.length && exercises[j].supersetGroup?.trim() === group) {
        members.push(exercises[j])
        j += 1
      }
      groups.push({
        kind: members.length > 1 ? 'superset' : 'single',
        key: `group-${group}-${i}`,
        label: supersetLabel(group),
        exercises: members,
      })
      i = j
    } else {
      groups.push({ kind: 'single', key: `ex-${exercises[i].id}`, exercises: [exercises[i]] })
      i += 1
    }
  }
  return groups
}

export function WorkoutSessionLogger({
  session, day, lastSetValues, onUpdated,
}: WorkoutSessionLoggerProps) {
  const { t } = useTranslation(['phase3', 'common'])
  const toast = useToast()
  const [rows, setRows] = useState<SetRow[]>(() => buildRows(session, day.exercises, lastSetValues))
  const [clientNotes, setClientNotes] = useState(session.clientNotes ?? '')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [saveError, setSaveError] = useState(false)
  const [saving, setSaving] = useState(false)
  const [pendingLeave, setPendingLeave] = useState<(() => void) | null>(null)
  const [completeOpen, setCompleteOpen] = useState(false)
  const [completing, setCompleting] = useState(false)
  const [deletingKey, setDeletingKey] = useState<string | null>(null)

  const rowsRef = useRef(rows)
  useEffect(() => { rowsRef.current = rows }, [rows])
  const busyRef = useRef(false)
  const inFlightRef = useRef<Promise<boolean> | null>(null)

  const hasUnsaved = useMemo(
    () => saving || rows.some((r) => r.status === 'dirty' || r.status === 'error'),
    [saving, rows],
  )
  const dirtySignature = useMemo(
    () => rows
      .filter((r) => r.status === 'dirty' || r.status === 'error')
      .map((r) => `${r.key}|${r.weightKg}|${r.reps}|${r.durationSeconds}|${r.rpe}`)
      .join(';'),
    [rows],
  )

  useUnsavedChangesGuard(hasUnsaved, (go) => setPendingLeave(() => go))

  const saveRowsImpl = useCallback(async (snapshot: SetRow[]): Promise<boolean> => {
    if (snapshot.length === 0) return true
    busyRef.current = true
    setSaving(true)

    const clientErrors: Record<string, string> = {}
    for (const row of snapshot) {
      if (
        !row.weightKg.trim() && !row.reps.trim() &&
        !row.durationSeconds.trim() && !row.rpe.trim()
      ) {
        clientErrors[`${row.dayExerciseId}.${row.setNumber}`] = t('phase3:client.logging.inputError')
      }
    }
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors((prev) => ({ ...prev, ...clientErrors }))
      setRows((prev) => prev.map((r) =>
        clientErrors[`${r.dayExerciseId}.${r.setNumber}`] ? { ...r, status: 'error' } : r,
      ))
      busyRef.current = false
      setSaving(false)
      return false
    }

    const payload = snapshot.map((row) => ({
      id: row.id ?? null,
      dayExerciseId: row.dayExerciseId,
      setNumber: row.setNumber,
      weightKg: parseDecimal(row.weightKg),
      reps: parseInteger(row.reps, 0, 500),
      durationSeconds: parseInteger(row.durationSeconds, 5, 3600),
      rpe: parseInteger(row.rpe, 1, 10),
    }))

    try {
      const updated = await upsertMySessionSets(session.id, payload)
      onUpdated(updated)
      setRows((prev) => prev.map((row) => {
        const sent = snapshot.find((s) => s.key === row.key)
        if (!sent || !valuesMatch(row, sent)) return row
        const savedLog = updated.setLogs.find(
          (l) => l.dayExerciseId === row.dayExerciseId && l.setNumber === row.setNumber,
        )
        return {
          ...row,
          id: savedLog?.id ?? row.id,
          status: 'saved',
        }
      }))
      setFieldErrors({})
      setSaveError(false)
      return true
    } catch (err) {
      setRows((prev) => prev.map((row) =>
        snapshot.some((s) => s.key === row.key && valuesMatch(row, s))
          ? { ...row, status: 'error' }
          : row,
      ))
      setSaveError(true)
      if (err instanceof ApiError && err.status === 400) {
        const server = apiFieldErrors<string>(err.payload, 'path')
        const mapped: Record<string, string> = {}
        for (const [key, message] of Object.entries(server)) {
          const match = /^setLogs\.([^.]+)\.(\d+)$/.exec(key)
          if (match && message) mapped[`${match[1]}.${match[2]}`] = message
        }
        setFieldErrors((prev) => ({ ...prev, ...mapped }))
      }
      return false
    } finally {
      busyRef.current = false
      setSaving(false)
    }
  }, [onUpdated, session.id, t])

  const saveRows = useCallback(async (snapshot: SetRow[]): Promise<boolean> => {
    if (busyRef.current) {
      const inFlight = inFlightRef.current
      const ok = inFlight ? await inFlight : true
      if (!ok) return false
      const remaining = rowsRef.current.filter((r) => r.status === 'dirty' || r.status === 'error')
      return remaining.length === 0 ? true : saveRowsImpl(remaining)
    }
    const work = saveRowsImpl(snapshot)
    inFlightRef.current = work
    try {
      return await work
    } finally {
      inFlightRef.current = null
    }
  }, [saveRowsImpl])

  useEffect(() => {
    if (!dirtySignature) return
    const timer = window.setTimeout(() => {
      const snapshot = rowsRef.current.filter((r) => r.status === 'dirty' || r.status === 'error')
      void saveRows(snapshot)
    }, 700)
    return () => window.clearTimeout(timer)
  }, [dirtySignature, saveRows])

  function updateRow(key: string, patch: Partial<SetRow>) {
    setRows((prev) => prev.map((row) =>
      row.key === key ? { ...row, ...patch, status: 'dirty' } : row,
    ))
    setSaveError(false)
  }

  function addSet(exercise: PlanExercise) {
    const existing = rows.filter((row) => row.dayExerciseId === exercise.id)
    const nextNumber = Math.max(0, ...existing.map((r) => r.setNumber)) + 1
    const last = lastSetValues.find((item) => item.dayExerciseId === exercise.id)
    const previous = existing[existing.length - 1]
    setRows((prev) => [
      ...prev,
      {
        key: nextKey('set'),
        dayExerciseId: exercise.id,
        setNumber: nextNumber,
        weightKg: previous?.weightKg ?? fmtNumber(last?.weightKg),
        reps: previous?.reps ?? fmtNumber(last?.reps),
        durationSeconds: previous?.durationSeconds ?? fmtNumber(last?.durationSeconds),
        rpe: previous?.rpe ?? fmtNumber(last?.rpe),
        status: 'empty',
      },
    ])
  }

  async function removeSet(row: SetRow) {
    if (deletingKey) return
    if (row.id) {
      setDeletingKey(row.key)
      try {
        await deleteMySetLog(session.id, row.id)
      } catch {
        toast.notify({ variant: 'error', message: t('phase3:client.logging.saveErrorTitle') })
        return
      } finally {
        setDeletingKey(null)
      }
    }
    setRows((prev) => prev.filter((r) => r.key !== row.key))
  }

  async function onComplete() {
    if (completing) return
    setCompleting(true)
    try {
      const dirty = rowsRef.current.filter((r) => r.status === 'dirty' || r.status === 'error')
      const saved = await saveRows(dirty)
      if (!saved) {
        setCompleteOpen(false)
        toast.notify({ variant: 'error', message: t('phase3:client.logging.inputError') })
        return
      }
      const completed = await completeMySession(session.id, clientNotes.trim() || null)
      onUpdated(completed)
      setCompleteOpen(false)
      toast.notify({ variant: 'success', message: t('phase3:client.logging.completeSuccess') })
    } catch (err) {
      toast.notify({
        variant: 'error',
        message: err instanceof ApiError ? firstApiError(err.payload) ?? t('phase3:client.logging.saveErrorTitle') : t('phase3:client.logging.saveErrorTitle'),
      })
    } finally {
      setCompleting(false)
    }
  }

  const groups = groupExercises(day.exercises, (group) => t('phase3:client.supersetLabel', { group }))
  const loggedSets = rows.filter((r) => r.status === 'saved').length
  const hasPrefill = lastSetValues.length > 0

  function renderExercise(exercise: PlanExercise, inGroup: boolean): ReactNode {
    const exerciseRows = rows.filter((row) => row.dayExerciseId === exercise.id)
    const targetText = [
      exercise.sets ? `${exercise.sets} ×` : '',
      exercise.repsMin !== null
        ? exercise.repsMax !== null && exercise.repsMax !== exercise.repsMin
          ? `${exercise.repsMin}-${exercise.repsMax}`
          : String(exercise.repsMin)
        : exercise.durationSeconds !== null
          ? `${exercise.durationSeconds}s`
          : '',
    ].filter(Boolean).join(' ')

    return (
      <div key={exercise.id} className={inGroup ? 'space-y-3 rounded-lg border border-brand-border-subtle p-3' : 'space-y-3'}>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            {!inGroup && (
              <Badge variant="neutral">{t('phase3:muscleGroups.' + (exercise.muscleGroup ?? 'Other'))}</Badge>
            )}
            <h4 className="mt-1 text-body font-semibold text-brand-text break-words">{exercise.exerciseName}</h4>
            <p className="text-caption text-brand-text-secondary">
              {t('phase3:client.targetLabel')}: {targetText || '-'}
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
        </div>
        {exercise.notes && (
          <p className="whitespace-pre-wrap text-body-small text-brand-text-secondary">{exercise.notes}</p>
        )}
        {hasPrefill && (
          <p className="text-caption text-brand-text-muted">{t('phase3:client.logging.prefillHint')}</p>
        )}

        <div className="space-y-3">
          {exerciseRows.map((row) => (
            <div key={row.key} className="rounded-lg border border-brand-border bg-brand-background-elevated/60 p-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-label font-semibold text-brand-text">
                  {t('phase3:client.logging.set', { number: row.setNumber })}
                </span>
                <div className="flex items-center gap-2">
                  {row.status === 'saved' && (
                    <span className="inline-flex items-center gap-1 text-caption text-success-text">
                      <Check className="size-3.5" aria-hidden="true" />
                      {t('phase3:client.logging.saved')}
                    </span>
                  )}
                  {(row.status === 'dirty' || row.status === 'saving') && (
                    <span className="text-caption text-brand-text-secondary">{t('phase3:client.logging.saving')}</span>
                  )}
                  {row.status === 'error' && (
                    <span className="inline-flex items-center gap-1 text-caption text-error-text">
                      <AlertTriangle className="size-3.5" aria-hidden="true" />
                      {t('phase3:client.logging.saveError')}
                    </span>
                  )}
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    aria-label={t('phase3:client.logging.removeSet')}
                    title={t('phase3:client.logging.removeSet')}
                    disabled={deletingKey === row.key}
                    onClick={() => void removeSet(row)}
                  >
                    <Trash2 className="size-4 text-error" aria-hidden="true" />
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <Input
                  label={t('phase3:client.logging.weight')}
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  min={0}
                  max={1000}
                  value={row.weightKg}
                  onChange={(e) => updateRow(row.key, { weightKg: e.target.value })}
                  error={fieldErrors[`${row.dayExerciseId}.${row.setNumber}`]}
                  className="min-h-12 text-base"
                />
                <Input
                  label={t('phase3:client.logging.reps')}
                  type="number"
                  inputMode="numeric"
                  step="1"
                  min={0}
                  max={500}
                  value={row.reps}
                  onChange={(e) => updateRow(row.key, { reps: e.target.value })}
                  className="min-h-12 text-base"
                />
                <Input
                  label={t('phase3:client.logging.duration')}
                  type="number"
                  inputMode="numeric"
                  step="1"
                  min={5}
                  max={3600}
                  value={row.durationSeconds}
                  onChange={(e) => updateRow(row.key, { durationSeconds: e.target.value })}
                  className="min-h-12 text-base"
                />
                <Input
                  label={t('phase3:client.logging.rpe')}
                  type="number"
                  inputMode="decimal"
                  step="1"
                  min={1}
                  max={10}
                  value={row.rpe}
                  onChange={(e) => updateRow(row.key, { rpe: e.target.value })}
                  className="min-h-12 text-base"
                />
              </div>
            </div>
          ))}
        </div>
        {exercise.restSeconds !== null && exerciseRows.length > 0 && (
          <p className="text-caption text-brand-text-muted">
            {t('phase3:client.logging.restHint', { seconds: exercise.restSeconds })}
          </p>
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="min-h-11"
          onClick={() => addSet(exercise)}
          leadingIcon={<Plus className="size-4" />}
        >
          {t('phase3:client.logging.addSet')}
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-h4 text-brand-text">{t('phase3:client.logging.sessionTitle')}</h2>
            <p className="mt-1 text-caption text-brand-text-secondary">
              {day.name} · {t('phase3:sessionStatuses.' + session.status)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {saveError && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => void saveRows(rowsRef.current.filter((r) => r.status === 'error' || r.status === 'dirty'))}
                leadingIcon={<RefreshCw className="size-4" />}
              >
                {t('phase3:client.logging.retry')}
              </Button>
            )}
            <Button type="button" size="lg" className="min-h-11" onClick={() => setCompleteOpen(true)}>
              {t('phase3:client.completeSession')}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-caption text-brand-text-muted">{t('phase3:client.logging.sameDayRule')}</p>
          {saveError && (
            <div className="flex items-center gap-2 rounded-lg border border-error-border bg-error-background p-3 text-body-small text-error-text" role="alert">
              <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
              <span>{t('phase3:client.logging.saveErrorTitle')}</span>
            </div>
          )}
          <div className="space-y-4">
            {groups.map((group) => (
              <Card key={group.key} className="border-brand-border-subtle">
                <CardHeader>
                  {group.kind === 'superset' ? (
                    <Badge variant="brand">{group.label}</Badge>
                  ) : (
                    <span className="text-caption text-brand-text-muted">{t('phase3:client.setsLabel')}</span>
                  )}
                </CardHeader>
                <CardContent className="space-y-4">
                  {group.exercises.map((exercise) => renderExercise(exercise, group.exercises.length > 1))}
                </CardContent>
              </Card>
            ))}
          </div>
          <Textarea
            label={t('phase3:client.logging.clientNotes')}
            value={clientNotes}
            onChange={(e) => setClientNotes(e.target.value)}
            maxLength={1000}
            rows={2}
          />
          <div className="flex items-center justify-between gap-2 text-caption text-brand-text-muted">
            <span>{t('phase3:client.logging.sameDayRule')}</span>
            <span>{t('phase3:client.history.setsCount', { count: loggedSets })}</span>
          </div>
        </CardContent>
      </Card>

      {/* Complete session confirmation with summary */}
      <Dialog
        open={completeOpen}
        onClose={() => { if (!completing) setCompleteOpen(false) }}
        title={t('phase3:client.logging.completeTitle')}
        description={t('phase3:client.logging.completeDesc')}
        size="md"
        footer={(
          <>
            <Button variant="secondary" disabled={completing} onClick={() => setCompleteOpen(false)}>
              {t('common:cancel')}
            </Button>
            <Button loading={completing} disabled={completing} onClick={() => void onComplete()}>
              {t('phase3:client.logging.completeConfirm')}
            </Button>
          </>
        )}
      >
        <div className="space-y-2">
          <p className="text-body-small text-brand-text-secondary">{t('phase3:client.logging.sameDayRule')}</p>
          <ul className="divide-y divide-brand-border-subtle rounded-lg border border-brand-border">
            {day.exercises.map((exercise) => (
              <li key={exercise.id} className="flex items-center justify-between gap-2 px-3 py-2 text-body-small">
                <span className="min-w-0 break-words text-brand-text">{exercise.exerciseName}</span>
                <span className="shrink-0 text-brand-text-secondary">
                  {t('phase3:profile.sessionSets', { count: rows.filter((r) => r.dayExerciseId === exercise.id).length })}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Dialog>

      {/* Leave warning */}
      <Dialog
        open={Boolean(pendingLeave)}
        onClose={() => setPendingLeave(null)}
        title={t('phase3:client.logging.saveErrorTitle')}
        description={t('phase3:client.logging.unsavedWarning')}
        size="sm"
        footer={(
          <>
            <Button variant="secondary" onClick={() => setPendingLeave(null)}>{t('common:cancel')}</Button>
            <Button variant="danger" onClick={() => {
              const go = pendingLeave
              setPendingLeave(null)
              go?.()
            }}>
              {t('phase3:client.logging.leaveAnyway')}
            </Button>
          </>
        )}
      >
        <p className="text-body-small text-brand-text-secondary">{t('phase3:client.logging.unsavedWarning')}</p>
      </Dialog>
    </div>
  )
}
