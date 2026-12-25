import { apiRequest } from '@/lib/api/client'
import type {
  AssignPlanInput,
  BulkCreateExercisesResult,
  ClientTodayWorkout,
  ClientWorkoutPlan,
  ClientWorkoutPlanView,
  ClientWorkoutSession,
  CoachWorkoutSummary,
  Exercise,
  ExerciseInput,
  ExerciseProgress,
  MuscleGroup,
  PagedClientWorkoutPlans,
  PagedClientWorkoutSessions,
  PagedExercises,
  PagedWorkoutSessions,
  PagedWorkoutTemplates,
  PlanStatus,
  UpdatePlanInput,
  UpsertTemplateInput,
  UpsertSetLogInput,
  Weekday,
  WorkoutTemplate,
} from './types'

function qs(params: Record<string, string | number | boolean | null | undefined>) {
  const sp = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === '') continue
    sp.set(k, String(v))
  }
  const s = sp.toString()
  return s ? `?${s}` : ''
}

// ---- Coach: exercise library ----

export function listExercises(params: {
  search?: string
  muscleGroup?: MuscleGroup | ''
  includeArchived?: boolean
  page?: number
  pageSize?: number
} = {}, signal?: AbortSignal) {
  return apiRequest<PagedExercises>(
    `/api/v1/coach/exercises${qs(params)}`,
    { signal },
  )
}

export function createExercise(payload: ExerciseInput) {
  return apiRequest<Exercise>('/api/v1/coach/exercises', { method: 'POST', body: payload })
}

export function updateExercise(id: string, payload: ExerciseInput) {
  return apiRequest<Exercise>(`/api/v1/coach/exercises/${id}`, { method: 'PUT', body: payload })
}

export function setExerciseActive(id: string, isActive: boolean) {
  return apiRequest<Exercise>(`/api/v1/coach/exercises/${id}/active`, {
    method: 'PATCH',
    body: { isActive },
  })
}

export function bulkCreateExercises(names: string[], defaultMuscleGroup: MuscleGroup) {
  return apiRequest<BulkCreateExercisesResult>('/api/v1/coach/exercises/bulk', {
    method: 'POST',
    body: { names, defaultMuscleGroup },
  })
}

// ---- Coach: templates ----

export function listTemplates(params: {
  search?: string
  includeArchived?: boolean
  page?: number
  pageSize?: number
} = {}, signal?: AbortSignal) {
  return apiRequest<PagedWorkoutTemplates>(
    `/api/v1/coach/workout-templates${qs(params)}`,
    { signal },
  )
}

export function getTemplate(id: string, signal?: AbortSignal) {
  return apiRequest<WorkoutTemplate>(`/api/v1/coach/workout-templates/${id}`, { signal })
}

export function createTemplate(payload: UpsertTemplateInput) {
  return apiRequest<WorkoutTemplate>('/api/v1/coach/workout-templates', {
    method: 'POST',
    body: payload,
  })
}

export function updateTemplate(id: string, payload: UpsertTemplateInput) {
  return apiRequest<WorkoutTemplate>(`/api/v1/coach/workout-templates/${id}`, {
    method: 'PUT',
    body: payload,
  })
}

export function setTemplateActive(id: string, isActive: boolean) {
  return apiRequest<WorkoutTemplate>(`/api/v1/coach/workout-templates/${id}/active`, {
    method: 'PATCH',
    body: { isActive },
  })
}

export function duplicateTemplate(id: string) {
  return apiRequest<WorkoutTemplate>(`/api/v1/coach/workout-templates/${id}/duplicate`, {
    method: 'POST',
  })
}

// ---- Coach: client plans ----

export function listClientPlans(clientId: string, params: { page?: number; pageSize?: number } = {}) {
  return apiRequest<PagedClientWorkoutPlans>(
    `/api/v1/coach/clients/${clientId}/workout-plans${qs(params)}`,
  )
}

export function getPlan(id: string, signal?: AbortSignal) {
  return apiRequest<ClientWorkoutPlan>(`/api/v1/coach/workout-plans/${id}`, { signal })
}

export function assignPlan(clientId: string, payload: AssignPlanInput) {
  return apiRequest<ClientWorkoutPlan>(`/api/v1/coach/clients/${clientId}/workout-plans`, {
    method: 'POST',
    body: payload,
  })
}

export function updatePlan(id: string, payload: UpdatePlanInput) {
  return apiRequest<ClientWorkoutPlan>(`/api/v1/coach/workout-plans/${id}`, {
    method: 'PUT',
    body: payload,
  })
}

export function updatePlanStatus(id: string, status: PlanStatus) {
  return apiRequest<ClientWorkoutPlan>(`/api/v1/coach/workout-plans/${id}/status`, {
    method: 'PATCH',
    body: { status },
  })
}

export function copyPlanToClient(id: string, clientId: string) {
  return apiRequest<ClientWorkoutPlan>(`/api/v1/coach/workout-plans/${id}/copy-to/${clientId}`, {
    method: 'POST',
  })
}

// ---- Coach: read-only client sessions and progression ----

export function listClientSessions(clientId: string, params: { page?: number; pageSize?: number } = {}) {
  return apiRequest<PagedWorkoutSessions>(
    `/api/v1/coach/clients/${clientId}/workout-sessions${qs(params)}`,
  )
}

export function getClientExerciseProgress(clientId: string, exerciseName: string, signal?: AbortSignal) {
  return apiRequest<ExerciseProgress>(
    `/api/v1/coach/clients/${clientId}/exercise-progress${qs({ exerciseName })}`,
    { signal },
  )
}

export function getCoachWorkoutSummary(signal?: AbortSignal) {
  return apiRequest<CoachWorkoutSummary>('/api/v1/coach/workouts/summary', { signal })
}

// ---- Client ----

export function getMyActivePlan(signal?: AbortSignal) {
  return apiRequest<ClientWorkoutPlanView>('/api/v1/client/workout/plan', { signal })
}

export function getMyTodayWorkout(signal?: AbortSignal) {
  return apiRequest<ClientTodayWorkout>('/api/v1/client/workout/today', { signal })
}

export function startMySession(dayId: string, sessionDate?: string) {
  return apiRequest<ClientWorkoutSession>('/api/v1/client/workout/sessions', {
    method: 'POST',
    body: { dayId, sessionDate: sessionDate ?? null },
  })
}

export function upsertMySessionSets(sessionId: string, setLogs: UpsertSetLogInput[]) {
  return apiRequest<ClientWorkoutSession>(`/api/v1/client/workout/sessions/${sessionId}/sets`, {
    method: 'PUT',
    body: { setLogs },
  })
}

export function completeMySession(sessionId: string, clientNotes?: string | null) {
  return apiRequest<ClientWorkoutSession>(`/api/v1/client/workout/sessions/${sessionId}/complete`, {
    method: 'POST',
    body: { clientNotes: clientNotes ?? null },
  })
}

export function deleteMySetLog(sessionId: string, setLogId: string) {
  return apiRequest<ClientWorkoutSession>(
    `/api/v1/client/workout/sessions/${sessionId}/sets/${setLogId}`,
    { method: 'DELETE' },
  )
}

export function getMyHistory(params: { page?: number; pageSize?: number } = {}, signal?: AbortSignal) {
  return apiRequest<PagedClientWorkoutSessions>(`/api/v1/client/workout/history${qs(params)}`, {
    signal,
  })
}

export function getMyExerciseProgress(exerciseName: string, signal?: AbortSignal) {
  return apiRequest<ExerciseProgress>(`/api/v1/client/workout/progress${qs({ exerciseName })}`, {
    signal,
  })
}

// ---- Helpers shared across builders and client screens ----

/** Egypt weekday from a local date (Saturday-first week). */
export function egyptWeekday(date: Date): Weekday {
  const weekdays: Weekday[] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  return weekdays[date.getDay()]
}

/** Local ISO date (YYYY-MM-DD) safe for DateOnly API fields. */
export function localIsoDate(date: Date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function shiftIsoDate(iso: string, days: number): string {
  const date = new Date(`${iso}T00:00:00`)
  date.setDate(date.getDate() + days)
  return localIsoDate(date)
}
