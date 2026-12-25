export const muscleGroups = [
  'Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps', 'Forearms',
  'Quadriceps', 'Hamstrings', 'Glutes', 'Calves', 'Core', 'FullBody', 'Cardio', 'Other',
] as const
export type MuscleGroup = (typeof muscleGroups)[number]

export const weekdays = [
  'Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday',
] as const
export type Weekday = (typeof weekdays)[number]

export const planStatuses = ['Active', 'Completed', 'Archived'] as const
export type PlanStatus = (typeof planStatuses)[number]

export const sessionStatuses = ['InProgress', 'Completed'] as const
export type SessionStatus = (typeof sessionStatuses)[number]

export type Exercise = {
  id: string
  name: string
  muscleGroup: MuscleGroup
  equipment: string | null
  instructions: string | null
  videoUrl: string | null
  isActive: boolean
  createdAtUtc: string
  updatedAtUtc: string
}

export type ExerciseInput = {
  name: string
  muscleGroup: MuscleGroup
  equipment: string | null
  instructions: string | null
  videoUrl: string | null
}

export type PagedExercises = {
  items: Exercise[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}

export type BulkCreateExercisesResult = {
  createdCount: number
  skippedCount: number
  createdNames: string[]
  skippedNames: string[]
}

export type UpsertExerciseRow = {
  id?: string | null
  order: number
  exerciseId?: string | null
  exerciseName?: string | null
  sets: number
  repsMin?: number | null
  repsMax?: number | null
  durationSeconds?: number | null
  restSeconds?: number | null
  targetRpe?: number | null
  tempo?: string | null
  supersetGroup?: string | null
  notes?: string | null
}

export type UpsertDay = {
  id?: string | null
  order: number
  name: string
  weekday?: Weekday | null
  notes?: string | null
  exercises: UpsertExerciseRow[]
}

export type TemplateExercise = {
  id: string
  order: number
  exerciseId: string | null
  exerciseName: string
  sets: number
  repsMin: number | null
  repsMax: number | null
  durationSeconds: number | null
  restSeconds: number | null
  targetRpe: number | null
  tempo: string | null
  supersetGroup: string | null
  notes: string | null
}

export type TemplateDay = {
  id: string
  order: number
  name: string
  notes: string | null
  exercises: TemplateExercise[]
}

export type WorkoutTemplateListItem = {
  id: string
  name: string
  description: string | null
  isActive: boolean
  dayCount: number
  exerciseCount: number
  createdAtUtc: string
  updatedAtUtc: string
}

export type WorkoutTemplate = {
  id: string
  name: string
  description: string | null
  isActive: boolean
  createdAtUtc: string
  updatedAtUtc: string
  days: TemplateDay[]
}

export type PagedWorkoutTemplates = {
  items: WorkoutTemplateListItem[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}

export type PlanExercise = {
  id: string
  order: number
  exerciseId: string | null
  exerciseName: string
  sets: number
  repsMin: number | null
  repsMax: number | null
  durationSeconds: number | null
  restSeconds: number | null
  targetRpe: number | null
  tempo: string | null
  supersetGroup: string | null
  notes: string | null
  videoUrl: string | null
  instructions: string | null
  muscleGroup: MuscleGroup | null
}

export type PlanDay = {
  id: string
  order: number
  name: string
  weekday: Weekday | null
  notes: string | null
  exercises: PlanExercise[]
}

export type ClientWorkoutPlanListItem = {
  id: string
  clientUserId: string
  clientFullName: string
  clientEmail: string
  sourceTemplateId: string | null
  name: string
  status: PlanStatus
  startDate: string
  endDate: string | null
  createdAtUtc: string
  updatedAtUtc: string
}

export type ClientWorkoutPlan = {
  id: string
  clientUserId: string
  clientFullName: string
  clientEmail: string
  sourceTemplateId: string | null
  name: string
  description: string | null
  coachNotes: string | null
  status: PlanStatus
  startDate: string
  endDate: string | null
  createdAtUtc: string
  updatedAtUtc: string
  days: PlanDay[]
}

export type ClientWorkoutPlanView = {
  id: string
  name: string
  description: string | null
  status: PlanStatus
  startDate: string
  endDate: string | null
  updatedAtUtc: string
  days: PlanDay[]
}

export type PagedClientWorkoutPlans = {
  items: ClientWorkoutPlanListItem[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}

export type UpsertTemplateInput = {
  name: string
  description?: string | null
  days: UpsertDay[]
}

export type UpsertPlanPayload = {
  name: string
  description?: string | null
  coachNotes?: string | null
  startDate: string
  endDate?: string | null
  status: PlanStatus
  days: UpsertDay[]
}

export type AssignPlanInput = {
  templateId?: string | null
  name: string
  description?: string | null
  coachNotes?: string | null
  startDate: string
  endDate?: string | null
  status?: PlanStatus
  days?: UpsertDay[] | null
}

export type UpdatePlanInput = {
  name: string
  description?: string | null
  coachNotes?: string | null
  startDate: string
  endDate?: string | null
  status: PlanStatus
  days: UpsertDay[]
}

export type WorkoutSetLog = {
  id: string
  sessionId: string
  dayExerciseId: string
  setNumber: number
  reps: number | null
  weightKg: number | null
  durationSeconds: number | null
  rpe: number | null
  createdAtUtc: string
  updatedAtUtc: string
}

export type WorkoutSession = {
  id: string
  clientUserId: string
  clientFullName: string
  clientEmail: string
  planId: string
  planName: string
  dayId: string
  dayName: string
  sessionDate: string
  status: SessionStatus
  clientNotes: string | null
  startedAtUtc: string
  completedAtUtc: string | null
  setLogs: WorkoutSetLog[]
}

export type ClientWorkoutSession = {
  id: string
  planId: string
  dayId: string
  dayName: string
  sessionDate: string
  status: SessionStatus
  clientNotes: string | null
  startedAtUtc: string
  completedAtUtc: string | null
  setLogs: WorkoutSetLog[]
}

export type PagedWorkoutSessions = {
  items: WorkoutSession[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}

export type PagedClientWorkoutSessions = {
  items: ClientWorkoutSession[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}

export type UpsertSetLogInput = {
  id?: string | null
  dayExerciseId: string
  setNumber: number
  reps?: number | null
  weightKg?: number | null
  durationSeconds?: number | null
  rpe?: number | null
}

export type ClientLastSetValue = {
  dayExerciseId: string
  weightKg: number | null
  reps: number | null
  durationSeconds: number | null
  rpe: number | null
}

export type ClientTodayWorkout = {
  today: string
  weekday: Weekday
  hasActivePlan: boolean
  plan: ClientWorkoutPlanView | null
  todayDay: PlanDay | null
  todaySession: ClientWorkoutSession | null
  lastSetValues: ClientLastSetValue[]
}

export type ExerciseProgressPoint = {
  sessionDate: string
  maxWeightKg: number | null
  totalVolume: number | null
}

export type ExerciseProgress = {
  exerciseName: string
  points: ExerciseProgressPoint[]
}

export type CoachWorkoutSummary = {
  activePlansCount: number
  clientsWithoutActivePlanCount: number
  sessionsCompletedLast7DaysCount: number
}
