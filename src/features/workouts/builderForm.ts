import { apiFieldErrors } from '@/lib/api/fieldErrors'
import type { ApiErrorPayload } from '@/lib/api/client'
import { localIsoDate } from './api'
import type {
  ClientWorkoutPlan,
  MuscleGroup,
  PlanStatus,
  UpsertDay,
  Weekday,
  WorkoutTemplate,
} from './types'

export type BuilderExercise = {
  key: string
  id?: string
  exerciseId: string
  exerciseName: string
  muscleGroup?: MuscleGroup | null
  videoUrl?: string | null
  sets: string
  repsMin: string
  repsMax: string
  durationSeconds: string
  restSeconds: string
  targetRpe: string
  tempo: string
  supersetGroup: string
  notes: string
}

export type BuilderDay = {
  key: string
  id?: string
  name: string
  weekday: Weekday | ''
  notes: string
  exercises: BuilderExercise[]
}

export type BuilderForm = {
  mode: 'template' | 'plan'
  id?: string
  name: string
  description: string
  coachNotes: string
  clientId?: string
  startDate: string
  endDate: string
  status: PlanStatus
  days: BuilderDay[]
}

export type BuilderErrors = Record<string, string | undefined>

let keySeq = 0
export function nextKey(prefix: string): string {
  keySeq += 1
  return `${prefix}-${keySeq}`
}

export function emptyBuilderExercise(overrides: Partial<BuilderExercise> = {}): BuilderExercise {
  return {
    key: nextKey('ex'),
    exerciseId: '',
    exerciseName: '',
    sets: '3',
    repsMin: '',
    repsMax: '',
    durationSeconds: '',
    restSeconds: '60',
    targetRpe: '',
    tempo: '',
    supersetGroup: '',
    notes: '',
    ...overrides,
  }
}

export function emptyBuilderDay(overrides: Partial<BuilderDay> = {}): BuilderDay {
  return {
    key: nextKey('day'),
    name: '',
    weekday: '',
    notes: '',
    exercises: [],
    ...overrides,
  }
}

export function emptyBuilderForm(mode: 'template' | 'plan', clientId?: string): BuilderForm {
  return {
    mode,
    name: '',
    description: '',
    coachNotes: '',
    clientId,
    startDate: localIsoDate(),
    endDate: '',
    status: 'Active',
    days: [emptyBuilderDay()],
  }
}

export function templateToBuilderForm(template: WorkoutTemplate): BuilderForm {
  return {
    mode: 'template',
    id: template.id,
    name: template.name,
    description: template.description ?? '',
    coachNotes: '',
    startDate: localIsoDate(),
    endDate: '',
    status: 'Active',
    days: template.days.map((day) =>
      emptyBuilderDay({
        id: day.id,
        name: day.name,
        notes: day.notes ?? '',
        exercises: day.exercises.map((ex) =>
          emptyBuilderExercise({
            id: ex.id,
            exerciseId: ex.exerciseId ?? '',
            exerciseName: ex.exerciseName,
            sets: String(ex.sets),
            repsMin: ex.repsMin === null ? '' : String(ex.repsMin),
            repsMax: ex.repsMax === null ? '' : String(ex.repsMax),
            durationSeconds: ex.durationSeconds === null ? '' : String(ex.durationSeconds),
            restSeconds: ex.restSeconds === null ? '' : String(ex.restSeconds),
            targetRpe: ex.targetRpe === null ? '' : String(ex.targetRpe),
            tempo: ex.tempo ?? '',
            supersetGroup: ex.supersetGroup ?? '',
            notes: ex.notes ?? '',
          }),
        ),
      }),
    ),
  }
}

/** Converts a template into a brand-new plan form (no template/child IDs carried over). */
export function templateToPlanForm(template: WorkoutTemplate, clientId: string): BuilderForm {
  const base = templateToBuilderForm(template)
  return {
    ...base,
    mode: 'plan',
    id: undefined,
    clientId,
    days: base.days.map((day) => ({
      ...day,
      id: undefined,
      weekday: '',
      exercises: day.exercises.map((ex) => ({ ...ex, id: undefined })),
    })),
  }
}

export function planToBuilderForm(plan: ClientWorkoutPlan): BuilderForm {
  return {
    mode: 'plan',
    id: plan.id,
    name: plan.name,
    description: plan.description ?? '',
    coachNotes: plan.coachNotes ?? '',
    clientId: plan.clientUserId,
    startDate: plan.startDate,
    endDate: plan.endDate ?? '',
    status: plan.status,
    days: plan.days.map((day) =>
      emptyBuilderDay({
        id: day.id,
        name: day.name,
        weekday: day.weekday ?? '',
        notes: day.notes ?? '',
        exercises: day.exercises.map((ex) =>
          emptyBuilderExercise({
            id: ex.id,
            exerciseId: ex.exerciseId ?? '',
            exerciseName: ex.exerciseName,
            muscleGroup: ex.muscleGroup,
            videoUrl: ex.videoUrl,
            sets: String(ex.sets),
            repsMin: ex.repsMin === null ? '' : String(ex.repsMin),
            repsMax: ex.repsMax === null ? '' : String(ex.repsMax),
            durationSeconds: ex.durationSeconds === null ? '' : String(ex.durationSeconds),
            restSeconds: ex.restSeconds === null ? '' : String(ex.restSeconds),
            targetRpe: ex.targetRpe === null ? '' : String(ex.targetRpe),
            tempo: ex.tempo ?? '',
            supersetGroup: ex.supersetGroup ?? '',
            notes: ex.notes ?? '',
          }),
        ),
      }),
    ),
  }
}

function toInt(value: string): number | null {
  const trimmed = value.trim()
  if (!trimmed) return null
  const num = Number(trimmed)
  return Number.isFinite(num) ? Math.trunc(num) : null
}

function toExercises(days: BuilderDay[]): BuilderExercise[] {
  return days.flatMap((day) => day.exercises)
}

export function builderDaysToPayload(days: BuilderDay[]): UpsertDay[] {
  return days.map((day, dayIndex) => ({
    id: day.id ?? null,
    order: dayIndex,
    name: day.name.trim(),
    weekday: day.weekday || null,
    notes: day.notes.trim() || null,
    exercises: day.exercises.map((ex, exIndex) => ({
      id: ex.id ?? null,
      order: exIndex,
      exerciseId: ex.exerciseId || null,
      exerciseName: ex.exerciseName.trim() || null,
      sets: Number(ex.sets) || 1,
      repsMin: toInt(ex.repsMin),
      repsMax: toInt(ex.repsMax),
      durationSeconds: toInt(ex.durationSeconds),
      restSeconds: toInt(ex.restSeconds),
      targetRpe: toInt(ex.targetRpe),
      tempo: ex.tempo.trim() || null,
      supersetGroup: ex.supersetGroup.trim() || null,
      notes: ex.notes.trim() || null,
    })),
  }))
}

export function builderToTemplatePayload(form: BuilderForm) {
  return {
    name: form.name.trim(),
    description: form.description.trim() || null,
    days: builderDaysToPayload(form.days).map((day) => ({
      id: day.id,
      order: day.order,
      name: day.name,
      notes: day.notes,
      exercises: day.exercises,
    })),
  }
}

export function builderToPlanPayload(form: BuilderForm) {
  return {
    name: form.name.trim(),
    description: form.description.trim() || null,
    coachNotes: form.coachNotes.trim() || null,
    startDate: form.startDate,
    endDate: form.endDate || null,
    status: form.status,
    days: builderDaysToPayload(form.days),
  }
}

/** Flattened exercise index (matches backend `days.exercises.{index}` validation keys). */
export function flatExerciseIndex(days: BuilderDay[], dayIndex: number, exerciseIndex: number): number {
  let index = 0
  for (let d = 0; d < dayIndex; d += 1) index += days[d]?.exercises.length ?? 0
  return index + exerciseIndex
}

export function validateBuilderForm(
  form: BuilderForm,
  errors: (key: string) => string,
): BuilderErrors {
  const result: BuilderErrors = {}
  if (form.name.trim().length < 2) result.name = errors('nameRequired')
  if (form.mode === 'plan') {
    if (!form.startDate) result.startDate = errors('startDateRequired')
    if (form.endDate && form.startDate && form.endDate < form.startDate) {
      result.endDate = errors('endDateBeforeStart')
    }
  }
  if (form.days.length === 0) result.days = errors('noDays')

  const flatExercises = toExercises(form.days)
  flatExercises.forEach((ex, index) => {
    if (!ex.exerciseId && !ex.exerciseName.trim()) {
      result[`exerciseName.${index}`] = errors('exerciseNameRequired')
    }
    const repsMin = toInt(ex.repsMin ?? '')
    const repsMax = toInt(ex.repsMax ?? '')
    const duration = toInt(ex.durationSeconds ?? '')
    if (repsMin === null && duration === null) {
      result[`repsMin.${index}`] = errors('repsOrDuration')
    }
    if (repsMax !== null && (repsMin === null || repsMax < repsMin)) {
      result[`repsMax.${index}`] = errors('repsMaxInvalid')
    }
  })

  form.days.forEach((day, index) => {
    if (!day.name.trim()) result[`day.${index}`] = errors('dayNameRequired')
    if (day.exercises.length === 0) result[`days`] = errors('noExercises')
  })

  return result
}

const knownBuilderKeys = new Set([
  'name', 'description', 'coachNotes', 'startDate', 'endDate', 'status', 'days',
])

/** Maps ASP.NET nested validation keys into builder error keys. */
export function mapBuilderServerErrors(payload: ApiErrorPayload | null | undefined): BuilderErrors {
  const mapped = apiFieldErrors<string>(payload, 'path')
  const result: BuilderErrors = {}
  for (const [key, message] of Object.entries(mapped)) {
    const exMatch = /^days\.exercises\.(\d+)\.(exerciseName|repsMin|repsMax)$/.exec(key)
    if (exMatch) {
      result[`${exMatch[2]}.${exMatch[1]}`] = message
      continue
    }
    const dayMatch = /^days\.(\d+)\.name$/.exec(key)
    if (dayMatch) {
      result[`day.${dayMatch[1]}`] = message
      continue
    }
    if (knownBuilderKeys.has(key) || key.startsWith('day.')) {
      result[key] = message
      continue
    }
    result.form = message
  }
  return result
}
