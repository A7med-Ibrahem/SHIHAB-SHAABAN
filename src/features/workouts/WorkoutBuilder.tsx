import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import {
  DndContext, KeyboardSensor, PointerSensor, closestCenter,
  useSensor, useSensors, type DragEndEvent as DndDragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext, arrayMove, sortableKeyboardCoordinates,
  useSortable, verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  ArrowDown, ArrowUp, ExternalLink, GripVertical, Link2, Plus, Trash2,
} from 'lucide-react'
import {
  Badge, Button, Card, CardContent, CardHeader, Dialog, EmptyState,
  Input, Select, Spinner, Textarea, useToast,
} from '@/components/ui'
import { ApiError } from '@/lib/api/client'
import { firstApiError } from '@/lib/api/fieldErrors'
import { createExercise, listExercises, updateExercise as updateLibraryExercise } from './api'
import {
  emptyBuilderDay, emptyBuilderExercise, flatExerciseIndex,
  mapBuilderServerErrors, validateBuilderForm,
  type BuilderDay, type BuilderErrors, type BuilderExercise, type BuilderForm,
} from './builderForm'
import { ExerciseFormFields } from './ExerciseFormFields'
import {
  emptyExerciseForm, exerciseFormToPayload, mapExerciseServerErrors,
  validateExerciseForm, validateExerciseVideoUrl, type ExerciseFormErrors, type ExerciseFormState,
} from './exerciseForm'
import { planStatuses, weekdays, type Exercise, type MuscleGroup } from './types'
import { useUnsavedChangesGuard } from './useUnsavedChangesGuard'

type WorkoutBuilderProps = {
  readonly initialForm: BuilderForm
  readonly clientName?: string
  readonly onSubmit: (form: BuilderForm) => Promise<void>
  readonly onCancel: () => void
}

type SortableExerciseProps = {
  exercise: BuilderExercise
  flatIndex: number
  errors: BuilderErrors
  onChange: (patch: Partial<BuilderExercise>) => void
  onMoveUp: () => void
  onMoveDown: () => void
  onRemove: () => void
  canMoveUp: boolean
  canMoveDown: boolean
  labels: {
    drag: string
    moveUp: string
    moveDown: string
    remove: string
    exerciseLabel: string
    customExercise: string
    sets: string
    repsMin: string
    repsMax: string
    duration: string
    rest: string
    rpe: string
    tempo: string
    superset: string
    notes: string
    videoLink: string
    openInNewTab: string
    videoAvailable: string
    noVideoLink: string
    editVideoLink: string
    repetitionsHint: string
  }
  muscleLabel: (group: MuscleGroup) => string
  onEditVideo: () => void
}

function SortableExerciseRow({
  exercise, flatIndex, errors, onChange, onMoveUp, onMoveDown, onRemove,
  canMoveUp, canMoveDown, labels, muscleLabel, onEditVideo,
}: SortableExerciseProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: exercise.key,
  })
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.85 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="rounded-lg border border-brand-border bg-brand-background-elevated/40 p-3 space-y-3"
    >
      <div className="flex items-start gap-2">
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label={labels.drag}
          title={labels.drag}
          className="mt-1 shrink-0 cursor-grab rounded-md border border-brand-border p-1.5 text-brand-text-secondary hover:bg-brand-surface focus-visible:shadow-focus focus-visible:outline-none active:cursor-grabbing"
        >
          <GripVertical className="size-4" aria-hidden="true" />
        </button>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            {exercise.muscleGroup && (
              <Badge variant="neutral">{muscleLabel(exercise.muscleGroup)}</Badge>
            )}
            <span className="inline-flex items-center gap-1 text-caption text-brand-text-muted">
              <Link2 className="size-3" aria-hidden="true" />
              {exercise.videoUrl ? labels.videoAvailable : labels.noVideoLink}
            </span>
            {exercise.videoUrl && (
              <a
                href={exercise.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-caption text-brand-primary hover:underline"
              >
                <ExternalLink className="size-3" aria-hidden="true" />
                {labels.videoLink} ({labels.openInNewTab})
              </a>
            )}
            {exercise.exerciseId && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={onEditVideo}
                leadingIcon={<Link2 className="size-3" aria-hidden="true" />}
              >
                {labels.editVideoLink}
              </Button>
            )}
          </div>
          <Input
            label={exercise.exerciseId ? labels.exerciseLabel : labels.customExercise}
            value={exercise.exerciseName}
            onChange={(e) => onChange({ exerciseName: e.target.value, exerciseId: '', muscleGroup: null, videoUrl: null })}
            error={errors[`exerciseName.${flatIndex}`]}
            maxLength={200}
            required
          />
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button type="button" size="sm" variant="ghost" aria-label={labels.moveUp} title={labels.moveUp} disabled={!canMoveUp} onClick={onMoveUp}>
            <ArrowUp className="size-4" aria-hidden="true" />
          </Button>
          <Button type="button" size="sm" variant="ghost" aria-label={labels.moveDown} title={labels.moveDown} disabled={!canMoveDown} onClick={onMoveDown}>
            <ArrowDown className="size-4" aria-hidden="true" />
          </Button>
          <Button type="button" size="sm" variant="ghost" aria-label={labels.remove} title={labels.remove} onClick={onRemove}>
            <Trash2 className="size-4 text-error" aria-hidden="true" />
          </Button>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-4">
        <Input label={labels.sets} type="number" inputMode="numeric" min={1} max={20} value={exercise.sets} onChange={(e) => onChange({ sets: e.target.value })} />
        <Input
          label={labels.repsMin}
          type="number"
          inputMode="numeric"
          min={1}
          max={200}
          value={exercise.repsMin}
          onChange={(e) => onChange({ repsMin: e.target.value })}
          error={errors[`repsMin.${flatIndex}`]}
          helperText={!exercise.durationSeconds ? labels.repetitionsHint : undefined}
        />
        <Input
          label={labels.repsMax}
          type="number"
          inputMode="numeric"
          min={1}
          max={200}
          value={exercise.repsMax}
          onChange={(e) => onChange({ repsMax: e.target.value })}
          error={errors[`repsMax.${flatIndex}`]}
        />
        <Input label={labels.duration} type="number" inputMode="numeric" min={5} max={3600} value={exercise.durationSeconds} onChange={(e) => onChange({ durationSeconds: e.target.value })} />
        <Input label={labels.rest} type="number" inputMode="numeric" min={0} max={900} value={exercise.restSeconds} onChange={(e) => onChange({ restSeconds: e.target.value })} />
        <Input label={labels.rpe} type="number" inputMode="numeric" min={1} max={10} value={exercise.targetRpe} onChange={(e) => onChange({ targetRpe: e.target.value })} />
        <Input label={labels.tempo} value={exercise.tempo} onChange={(e) => onChange({ tempo: e.target.value })} maxLength={20} />
        <Input label={labels.superset} value={exercise.supersetGroup} onChange={(e) => onChange({ supersetGroup: e.target.value })} maxLength={5} />
      </div>
      <Textarea
        label={labels.notes}
        value={exercise.notes}
        onChange={(e) => onChange({ notes: e.target.value })}
        maxLength={1000}
        rows={2}
      />
    </div>
  )
}

export function WorkoutBuilder({ initialForm, clientName, onSubmit, onCancel }: WorkoutBuilderProps) {
  const { t } = useTranslation(['phase3', 'common'])
  const toast = useToast()
  const [form, setForm] = useState<BuilderForm>(initialForm)
  const [baseline, setBaseline] = useState(() => JSON.stringify(initialForm))
  const [errors, setErrors] = useState<BuilderErrors>({})
  const [saving, setSaving] = useState(false)
  const [pendingLeave, setPendingLeave] = useState<(() => void) | null>(null)

  const [pickerDayIndex, setPickerDayIndex] = useState<number | null>(null)
  const [pickerSearch, setPickerSearch] = useState('')
  const [pickerExercises, setPickerExercises] = useState<Exercise[]>([])
  const [pickerLoading, setPickerLoading] = useState(false)

  const [createOpen, setCreateOpen] = useState(false)
  const [createForm, setCreateForm] = useState<ExerciseFormState>(emptyExerciseForm)
  const [createErrors, setCreateErrors] = useState<ExerciseFormErrors>({})
  const [creating, setCreating] = useState(false)

  const [videoTarget, setVideoTarget] = useState<{ dayIndex: number; exIndex: number; exercise: Exercise } | null>(null)
  const [videoUrl, setVideoUrl] = useState('')
  const [videoErrors, setVideoErrors] = useState<ExerciseFormErrors>({})
  const [videoBusy, setVideoBusy] = useState(false)

  const dirty = JSON.stringify(form) !== baseline
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  useUnsavedChangesGuard(dirty && !saving, (go) => setPendingLeave(() => go))

  const refreshPicker = useCallback(async (search: string, signal?: AbortSignal) => {
    setPickerLoading(true)
    try {
      const data = await listExercises({ search, pageSize: 100 }, signal)
      if (!signal?.aborted) setPickerExercises(data.items)
    } catch {
      if (!signal?.aborted) setPickerExercises([])
    } finally {
      if (!signal?.aborted) setPickerLoading(false)
    }
  }, [])

  useEffect(() => {
    if (pickerDayIndex === null) return
    const timer = window.setTimeout(() => {
      void refreshPicker(pickerSearch.trim())
    }, 250)
    return () => window.clearTimeout(timer)
  }, [pickerDayIndex, pickerSearch, refreshPicker])

  function updateForm(patch: Partial<BuilderForm>) {
    setForm((prev) => ({ ...prev, ...patch }))
  }

  function updateDay(dayIndex: number, patch: Partial<BuilderDay>) {
    setForm((prev) => ({
      ...prev,
      days: prev.days.map((day, i) => (i === dayIndex ? { ...day, ...patch } : day)),
    }))
  }

  function updateExercise(dayIndex: number, exIndex: number, patch: Partial<BuilderExercise>) {
    setForm((prev) => ({
      ...prev,
      days: prev.days.map((day, i) =>
        i === dayIndex
          ? {
              ...day,
              exercises: day.exercises.map((ex, j) => (j === exIndex ? { ...ex, ...patch } : ex)),
            }
          : day,
      ),
    }))
    const flat = flatExerciseIndex(form.days, dayIndex, exIndex)
    setErrors((prev) => {
      const next = { ...prev }
      delete next[`exerciseName.${flat}`]
      delete next[`repsMin.${flat}`]
      delete next[`repsMax.${flat}`]
      return next
    })
  }

  function moveDay(dayIndex: number, delta: number) {
    setForm((prev) => {
      const target = dayIndex + delta
      if (target < 0 || target >= prev.days.length) return prev
      return { ...prev, days: arrayMove(prev.days, dayIndex, target) }
    })
    setErrors({})
  }

  function moveExercise(dayIndex: number, exIndex: number, delta: number) {
    setForm((prev) => {
      const target = exIndex + delta
      const day = prev.days[dayIndex]
      if (!day || target < 0 || target >= day.exercises.length) return prev
      return {
        ...prev,
        days: prev.days.map((d, i) =>
          i === dayIndex ? { ...d, exercises: arrayMove(d.exercises, exIndex, target) } : d,
        ),
      }
    })
    setErrors({})
  }

  function removeExercise(dayIndex: number, exIndex: number) {
    setForm((prev) => ({
      ...prev,
      days: prev.days.map((day, i) =>
        i === dayIndex
          ? { ...day, exercises: day.exercises.filter((_, j) => j !== exIndex) }
          : day,
      ),
    }))
    setErrors({})
  }

  function handleDragEnd(dayIndex: number, event: DndDragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return
    setForm((prev) => {
      const day = prev.days[dayIndex]
      if (!day) return prev
      const oldIndex = day.exercises.findIndex((ex) => ex.key === active.id)
      const newIndex = day.exercises.findIndex((ex) => ex.key === over.id)
      if (oldIndex < 0 || newIndex < 0) return prev
      return {
        ...prev,
        days: prev.days.map((d, i) =>
          i === dayIndex ? { ...d, exercises: arrayMove(d.exercises, oldIndex, newIndex) } : d,
        ),
      }
    })
    setErrors({})
  }

  function addExerciseToDay(dayIndex: number, exercise?: Exercise) {
    setForm((prev) => ({
      ...prev,
      days: prev.days.map((day, i) =>
        i === dayIndex
          ? {
              ...day,
              exercises: [
                ...day.exercises,
                emptyBuilderExercise(
                  exercise
                    ? {
                        exerciseId: exercise.id,
                        exerciseName: exercise.name,
                        muscleGroup: exercise.muscleGroup,
                        videoUrl: exercise.videoUrl,
                      }
                    : {},
                ),
              ],
            }
          : day,
      ),
    }))
    setErrors({})
  }

  function updateCreateField<K extends keyof ExerciseFormState>(key: K, value: ExerciseFormState[K]) {
    setCreateForm((prev) => ({ ...prev, [key]: value }))
    setCreateErrors((prev) => ({ ...prev, [key]: undefined, form: undefined }))
  }

  async function onCreateExercise(e: FormEvent) {
    e.preventDefault()
    if (creating) return
    const nextErrors = validateExerciseForm(createForm, t)
    setCreateErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setCreating(true)
    try {
      const created = await createExercise(exerciseFormToPayload(createForm))
      if (pickerDayIndex !== null) addExerciseToDay(pickerDayIndex, created)
      setCreateOpen(false)
      setCreateForm(emptyExerciseForm)
      setCreateErrors({})
      setPickerDayIndex(null)
      setPickerSearch('')
      toast.notify({ variant: 'success', message: t('phase3:builder.createExerciseSuccess') })
    } catch (err) {
      if (err instanceof ApiError && err.status === 400) {
        const server = mapExerciseServerErrors(err.payload)
        if (Object.keys(server).length > 0) {
          setCreateErrors((prev) => ({ ...prev, ...server }))
          return
        }
      }
      setCreateErrors({ form: firstApiError(err instanceof ApiError ? err.payload : null) ?? t('phase3:library.errorTitle') })
    } finally {
      setCreating(false)
    }
  }

  async function openEditVideo(dayIndex: number, exIndex: number) {
    const row = form.days[dayIndex]?.exercises[exIndex]
    if (!row?.exerciseId) return
    let match = pickerExercises.find(
      (item) => item.id === row.exerciseId || item.name.toLowerCase() === row.exerciseName.trim().toLowerCase(),
    )
    if (!match) {
      try {
        const data = await listExercises({ search: row.exerciseName.trim(), includeArchived: true, pageSize: 100 })
        match = data.items.find((item) => item.id === row.exerciseId)
          ?? data.items.find((item) => item.name.toLowerCase() === row.exerciseName.trim().toLowerCase())
      } catch {
        match = undefined
      }
    }
    if (!match) {
      toast.notify({ variant: 'error', message: t('phase3:library.loadError') })
      return
    }
    setVideoTarget({ dayIndex, exIndex, exercise: match })
    setVideoUrl(match.videoUrl ?? '')
    setVideoErrors({})
  }

  async function onSaveVideo(e: FormEvent) {
    e.preventDefault()
    if (!videoTarget || videoBusy) return
    const nextErrors = validateExerciseVideoUrl(videoUrl, t)
    setVideoErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setVideoBusy(true)
    try {
      const payload = exerciseFormToPayload({
        name: videoTarget.exercise.name,
        muscleGroup: videoTarget.exercise.muscleGroup,
        equipment: videoTarget.exercise.equipment ?? '',
        instructions: videoTarget.exercise.instructions ?? '',
        videoUrl,
      })
      const updated = await updateLibraryExercise(videoTarget.exercise.id, payload)
      setForm((prev) => ({
        ...prev,
        days: prev.days.map((day) => ({
          ...day,
          exercises: day.exercises.map((ex) =>
            ex.exerciseId === updated.id ? { ...ex, videoUrl: updated.videoUrl } : ex,
          ),
        })),
      }))
      setVideoTarget(null)
      setVideoUrl('')
      toast.notify({ variant: 'success', message: t('phase3:builder.videoLinkSaved') })
    } catch (err) {
      if (err instanceof ApiError && err.status === 400) {
        const server = mapExerciseServerErrors(err.payload)
        if (Object.keys(server).length > 0) {
          setVideoErrors((prev) => ({ ...prev, ...server }))
          return
        }
      }
      setVideoErrors({ form: firstApiError(err instanceof ApiError ? err.payload : null) ?? t('phase3:library.errorTitle') })
    } finally {
      setVideoBusy(false)
    }
  }

  async function handleSubmit() {
    if (saving) return
    const validation = validateBuilderForm(form, (key) => t(`phase3:builder.validation.${key}`))
    setErrors(validation)
    if (Object.keys(validation).length > 0) return

    setSaving(true)
    try {
      await onSubmit(form)
      setBaseline(JSON.stringify(form))
      setErrors({})
    } catch (err) {
      if (err instanceof ApiError && err.status === 400) {
        const server = mapBuilderServerErrors(err.payload)
        if (Object.keys(server).length > 0) {
          setErrors((prev) => ({ ...prev, ...server }))
        } else {
          setErrors({ form: firstApiError(err.payload) ?? t('phase3:builder.saveError') })
        }
        return
      }
      setErrors({ form: t('phase3:builder.saveError') })
    } finally {
      setSaving(false)
    }
  }

  const rowLabels = useMemo(() => ({
    drag: t('phase3:builder.dragHandle'),
    moveUp: t('phase3:builder.moveUp'),
    moveDown: t('phase3:builder.moveDown'),
    remove: t('phase3:builder.removeExercise'),
    exerciseLabel: t('phase3:builder.exerciseLabel'),
    customExercise: t('phase3:builder.customExercise'),
    sets: t('phase3:builder.sets'),
    repsMin: t('phase3:builder.repsMin'),
    repsMax: t('phase3:builder.repsMax'),
    duration: t('phase3:builder.durationSeconds'),
    rest: t('phase3:builder.restSeconds'),
    rpe: t('phase3:builder.targetRpe'),
    tempo: t('phase3:builder.tempo'),
    superset: t('phase3:builder.supersetGroup'),
    notes: t('phase3:builder.notes'),
    videoLink: t('phase3:common.videoLink'),
    openInNewTab: t('phase3:common.openInNewTab'),
    videoAvailable: t('phase3:builder.videoAvailable'),
    noVideoLink: t('phase3:builder.noVideoLink'),
    editVideoLink: t('phase3:builder.editVideoLink'),
    repetitionsHint: t('phase3:builder.repetitionsHint'),
  }), [t])

  return (
    <>
      <div className="space-y-5 pb-20">
      <div className="space-y-4">
        <p className="text-overline uppercase tracking-[0.14em] text-brand-primary">
          {form.mode === 'template' ? t('phase3:builder.templateMode') : t('phase3:builder.planMode')}
        </p>
        <h1 className="text-h2 text-brand-text">
          {form.mode === 'template'
            ? form.id ? t('phase3:builder.editTemplateTitle') : t('phase3:builder.createTemplateTitle')
            : form.id ? t('phase3:builder.editPlanTitle') : t('phase3:builder.createPlanTitle')}
        </h1>
        {form.mode === 'plan' && clientName && (
          <p className="text-body-small text-brand-text-secondary">{clientName}</p>
        )}
        {errors.form && <p className="text-body-small text-error-text" role="alert">{errors.form}</p>}
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-h4 text-brand-text">{t('phase3:builder.name')}</h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            label={t('phase3:builder.name')}
            value={form.name}
            onChange={(e) => { updateForm({ name: e.target.value }); setErrors((p) => ({ ...p, name: undefined })) }}
            placeholder={t('phase3:builder.namePlaceholder')}
            error={errors.name}
            maxLength={200}
            required
          />
          <Textarea
            label={t('phase3:builder.description')}
            value={form.description}
            onChange={(e) => updateForm({ description: e.target.value })}
            helperText={t('phase3:builder.descriptionHint')}
            maxLength={1000}
            rows={3}
          />
          {form.mode === 'plan' && (
            <>
              <div className="grid gap-3 sm:grid-cols-3">
                <Input
                  label={t('phase3:builder.startDate')}
                  type="date"
                  value={form.startDate}
                  onChange={(e) => updateForm({ startDate: e.target.value })}
                  error={errors.startDate}
                  required
                />
                <Input
                  label={t('phase3:builder.endDate')}
                  type="date"
                  value={form.endDate}
                  onChange={(e) => { updateForm({ endDate: e.target.value }); setErrors((p) => ({ ...p, endDate: undefined })) }}
                  error={errors.endDate}
                />
                <Select
                  label={t('phase3:builder.status')}
                  value={form.status}
                  onChange={(e) => updateForm({ status: e.target.value as BuilderForm['status'] })}
                  options={planStatuses.map((value) => ({ value, label: t(`phase3:planStatuses.${value}`) }))}
                />
              </div>
              <Textarea
                label={t('phase3:builder.coachNotes')}
                value={form.coachNotes}
                onChange={(e) => updateForm({ coachNotes: e.target.value })}
                helperText={t('phase3:builder.coachNotesHint')}
                maxLength={2000}
                rows={3}
              />
            </>
          )}
        </CardContent>
      </Card>

      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-h4 text-brand-text">{t('phase3:common.days')}</h2>
          <p className="mt-1 text-body-small text-brand-text-secondary">{t('phase3:builder.reorderHint')}</p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => updateForm({ days: [...form.days, emptyBuilderDay()] })}
          leadingIcon={<Plus className="size-4" />}
        >
          {t('phase3:builder.addDay')}
        </Button>
      </div>
      {errors.days && <p className="text-body-small text-error-text" role="alert">{errors.days}</p>}

      {form.days.map((day, dayIndex) => {
        let offset = 0
        for (let d = 0; d < dayIndex; d += 1) offset += form.days[d]?.exercises.length ?? 0

        return (
          <Card key={day.key}>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <Badge variant="brand">{t('phase3:profile.dayLabel')} {dayIndex + 1}</Badge>
                {day.weekday && (
                  <Badge variant="neutral">{t(`phase3:weekdays.${day.weekday}`)}</Badge>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-1">
                <Button type="button" size="sm" variant="ghost" aria-label={t('phase3:builder.moveUp')} title={t('phase3:builder.moveUp')} disabled={dayIndex === 0} onClick={() => moveDay(dayIndex, -1)}>
                  <ArrowUp className="size-4" aria-hidden="true" />
                </Button>
                <Button type="button" size="sm" variant="ghost" aria-label={t('phase3:builder.moveDown')} title={t('phase3:builder.moveDown')} disabled={dayIndex === form.days.length - 1} onClick={() => moveDay(dayIndex, 1)}>
                  <ArrowDown className="size-4" aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  aria-label={t('phase3:builder.removeDay')}
                  title={t('phase3:builder.removeDay')}
                  disabled={form.days.length <= 1}
                  onClick={() => { updateForm({ days: form.days.filter((_, i) => i !== dayIndex) }); setErrors({}) }}
                >
                  <Trash2 className="size-4 text-error" aria-hidden="true" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  label={t('phase3:builder.dayName')}
                  value={day.name}
                  onChange={(e) => { updateDay(dayIndex, { name: e.target.value }); setErrors((p) => ({ ...p, [`day.${dayIndex}`]: undefined })) }}
                  placeholder={t('phase3:builder.dayNamePlaceholder')}
                  error={errors[`day.${dayIndex}`]}
                  maxLength={100}
                  required
                />
                {form.mode === 'plan' && (
                  <Select
                    label={t('phase3:builder.weekday')}
                    value={day.weekday}
                    onChange={(e) => updateDay(dayIndex, { weekday: e.target.value as BuilderDay['weekday'] })}
                    helperText={t('phase3:builder.weekdayHint')}
                    options={[
                      { value: '', label: t('phase3:builder.weekdayNone') },
                      ...weekdays.map((value) => ({ value, label: t(`phase3:weekdays.${value}`) })),
                    ]}
                  />
                )}
              </div>
              <Textarea
                label={t('phase3:builder.dayNotes')}
                value={day.notes}
                onChange={(e) => updateDay(dayIndex, { notes: e.target.value })}
                placeholder={t('phase3:builder.dayNotesPlaceholder')}
                maxLength={1000}
                rows={2}
              />

              {day.exercises.length === 0 ? (
                <EmptyState
                  title={t('phase3:builder.addExercise')}
                  description={t('phase3:builder.repetitionsHint')}
                  action={<Button type="button" size="sm" onClick={() => setPickerDayIndex(dayIndex)} leadingIcon={<Plus className="size-4" />}>{t('phase3:builder.addExercise')}</Button>}
                />
              ) : (
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={(event: DndDragEndEvent) => handleDragEnd(dayIndex, event)}
                >
                  <SortableContext
                    items={day.exercises.map((ex) => ex.key)}
                    strategy={verticalListSortingStrategy}
                  >
                    <div className="space-y-3">
                      {day.exercises.map((ex, exIndex) => (
                        <SortableExerciseRow
                          key={ex.key}
                          exercise={ex}
                          flatIndex={offset + exIndex}
                          errors={errors}
                          labels={rowLabels}
                          muscleLabel={(group) => t(`phase3:muscleGroups.${group}`)}
                          canMoveUp={exIndex > 0}
                          canMoveDown={exIndex < day.exercises.length - 1}
                          onChange={(patch) => updateExercise(dayIndex, exIndex, patch)}
                          onMoveUp={() => moveExercise(dayIndex, exIndex, -1)}
                          onMoveDown={() => moveExercise(dayIndex, exIndex, 1)}
                          onRemove={() => removeExercise(dayIndex, exIndex)}
                          onEditVideo={() => void openEditVideo(dayIndex, exIndex)}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </DndContext>
              )}

              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setPickerDayIndex(dayIndex)} leadingIcon={<Plus className="size-4" />}>
                  {t('phase3:builder.exercisePicker')}
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => addExerciseToDay(dayIndex)}>
                  {t('phase3:builder.customExercise')}
                </Button>
              </div>
            </CardContent>
          </Card>
        )
      })}

      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-brand-border bg-brand-surface-elevated/95 px-4 py-3 shadow-card backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <p className="text-caption text-brand-text-secondary">{t('phase3:builder.removedExercisesNote')}</p>
          <div className="flex gap-2">
            <Button type="button" variant="secondary" disabled={saving} onClick={onCancel}>
              {t('common:cancel')}
            </Button>
            <Button type="button" loading={saving} disabled={saving} onClick={() => void handleSubmit()}>
              {saving ? t('phase3:builder.saving') : t('phase3:builder.saveAndClose')}
            </Button>
          </div>
        </div>
      </div>

      {/* Searchable exercise library picker */}
      <Dialog
        open={pickerDayIndex !== null}
        onClose={() => { setPickerDayIndex(null); setPickerSearch('') }}
        title={t('phase3:builder.exercisePicker')}
        size="lg"
        footer={(
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setCreateForm({ ...emptyExerciseForm, name: pickerSearch.trim() })
                setCreateErrors({})
                setCreateOpen(true)
              }}
              leadingIcon={<Plus className="size-4" />}
            >
              {t("phase3:builder.cantFindCreate")}
            </Button>
            <Button variant="secondary" onClick={() => { setPickerDayIndex(null); setPickerSearch('') }}>
              {t('common:close')}
            </Button>
          </div>
        )}
      >
        <div className="space-y-3">
          <Input
            label={t('common:search')}
            type="search"
            value={pickerSearch}
            onChange={(e) => setPickerSearch(e.target.value)}
            placeholder={t('phase3:builder.exercisePickerSearch')}
          />
          {pickerLoading ? (
            <div className="flex items-center gap-2 py-4 text-brand-text-secondary">
              <Spinner size="sm" />
              <span>{t('common:loading')}</span>
            </div>
          ) : pickerExercises.length === 0 ? (
            <EmptyState title={t('phase3:builder.exercisePickerEmpty')} />
          ) : (
            <ul className="max-h-80 divide-y divide-brand-border-subtle overflow-y-auto rounded-lg border border-brand-border">
              {pickerExercises.map((exercise) => (
                <li key={exercise.id}>
                  <button
                    type="button"
                    className="flex w-full items-center justify-between gap-3 px-3 py-2 text-start hover:bg-brand-surface focus-visible:shadow-focus focus-visible:outline-none"
                    onClick={() => {
                      if (pickerDayIndex !== null) addExerciseToDay(pickerDayIndex, exercise)
                      setPickerDayIndex(null)
                      setPickerSearch('')
                    }}
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-brand-text">{exercise.name}</span>
                      <span className="block text-caption text-brand-text-muted">
                        {t(`phase3:muscleGroups.${exercise.muscleGroup}`)}
                        {exercise.equipment ? ` · ${exercise.equipment}` : ''}
                      </span>
                    </span>
                    <Plus className="size-4 shrink-0 text-brand-primary" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Dialog>

      {/* Inline create exercise from the picker */}
      <Dialog
        open={createOpen}
        onClose={() => { if (!creating) setCreateOpen(false) }}
        title={t('phase3:builder.createExerciseTitle')}
        description={t('phase3:library.form.videoUrlHelp')}
        size="md"
        footer={(
          <>
            <Button type="button" variant="secondary" disabled={creating} onClick={() => setCreateOpen(false)}>
              {t('common:cancel')}
            </Button>
            <Button type="submit" form="builder-create-exercise-form" loading={creating} disabled={creating}>
              {t('phase3:library.form.save')}
            </Button>
          </>
        )}
      >
        <form id="builder-create-exercise-form" onSubmit={(e) => void onCreateExercise(e)} noValidate>
          <ExerciseFormFields
            form={createForm}
            errors={createErrors}
            disabled={creating}
            onChange={updateCreateField}
          />
        </form>
      </Dialog>

      {/* Edit library video link */}
      <Dialog
        open={Boolean(videoTarget)}
        onClose={() => { if (!videoBusy) setVideoTarget(null) }}
        title={t('phase3:builder.editVideoLink')}
        description={videoTarget?.exercise.name}
        size="sm"
        footer={(
          <>
            <Button type="button" variant="secondary" disabled={videoBusy} onClick={() => setVideoTarget(null)}>
              {t('common:cancel')}
            </Button>
            <Button type="submit" form="builder-edit-video-form" loading={videoBusy} disabled={videoBusy}>
              {t('phase3:builder.saveVideoLink')}
            </Button>
          </>
        )}
      >
        <form id="builder-edit-video-form" onSubmit={(e) => void onSaveVideo(e)} className="space-y-4" noValidate>
          <div className="flex items-start gap-2 rounded-lg border border-warning-border bg-warning-background p-3 text-body-small text-warning-text" role="note">
            <Link2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>{t('phase3:builder.videoWarning')}</span>
          </div>
          <Input
            label={t('phase3:library.form.videoUrl')}
            type="url"
            value={videoUrl}
            onChange={(e) => { setVideoUrl(e.target.value); setVideoErrors({}) }}
            placeholder={t('phase3:library.form.videoUrlPlaceholder')}
            helperText={t('phase3:library.form.videoUrlHelp')}
            error={videoErrors.videoUrl ?? videoErrors.form}
            maxLength={500}
            disabled={videoBusy}
          />
        </form>
      </Dialog>

      {/* Unsaved changes guard */}
      <Dialog
        open={Boolean(pendingLeave)}
        onClose={() => setPendingLeave(null)}
        title={t('phase3:builder.unsavedTitle')}
        description={t('phase3:builder.unsavedDescription')}
        size="sm"
        footer={(
          <>
            <Button variant="secondary" onClick={() => setPendingLeave(null)}>{t('common:cancel')}</Button>
            <Button
              variant="danger"
              onClick={() => {
                const go = pendingLeave
                setPendingLeave(null)
                setBaseline(JSON.stringify(form))
                go?.()
              }}
            >
              {t('phase3:builder.leaveConfirm')}
            </Button>
          </>
        )}
      >
        <p className="text-body-small text-brand-text-secondary">{t('phase3:builder.unsavedDescription')}</p>
      </Dialog>
    </>
  )
}
