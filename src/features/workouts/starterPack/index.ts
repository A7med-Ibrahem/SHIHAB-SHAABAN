import { ApiError } from '@/lib/api/client'
import { firstApiError } from '@/lib/api/fieldErrors'
import { createExercise, createTemplate, listExercises, listTemplates } from '../api'
import type { MuscleGroup, UpsertDay, UpsertTemplateInput } from '../types'

export type StarterPackExercise = {
  name: string
  muscleGroup: MuscleGroup
  equipment: string
  instructions: string
  videoUrl: string
  videoSource: { title: string; channel: string; verified: boolean }
}

export type StarterPackTemplateDay = {
  name: string
  notes: string
  exercises: Array<{
    exerciseName: string
    sets: number
    repsMin: number
    repsMax: number
    restSeconds: number
    targetRpe: number
    tempo: string | null
    supersetGroup: string | null
    notes: string | null
  }>
}

export type StarterPackTemplate = {
  name: string
  description: string
  days: StarterPackTemplateDay[]
}

export type StarterPack = {
  version: number
  exercises: StarterPackExercise[]
  templates: StarterPackTemplate[]
}

export type StarterPackPreview = {
  exerciseCount: number
  templateCount: number
  verifiedVideoCount: number
  searchLinkCount: number
  existingExerciseCount: number
  existingArchivedExerciseCount: number
  existingTemplateCount: number
}

export type ImportItemStatus = 'created' | 'skipped' | 'failed'
export type ImportReason =
  | 'created'
  | 'exists'
  | 'existsArchived'
  | 'templateExists'
  | 'missingExercise'
  | 'error'

export type ImportItemResult = {
  name: string
  status: ImportItemStatus
  reason: ImportReason
  detail?: string
}

export type ImportResult = {
  exercises: ImportItemResult[]
  templates: ImportItemResult[]
}

export type ImportProgress = {
  done: number
  total: number
  current: string
}

/** Dynamic import so the starter JSON stays out of the main frontend chunk. */
export async function loadStarterPack(): Promise<StarterPack> {
  const mod = await import('./ppl.json')
  return mod.default as StarterPack
}

async function fetchExistingExercises(): Promise<Map<string, { name: string; id: string; isActive: boolean }>> {
  const map = new Map<string, { name: string; id: string; isActive: boolean }>()
  let page = 1
  let totalPages: number
  do {
    const data = await listExercises({ includeArchived: true, page, pageSize: 100 })
    for (const item of data.items) map.set(item.name.trim().toLowerCase(), item)
    totalPages = Math.max(1, data.totalPages)
    page += 1
  } while (page <= totalPages)
  return map
}

async function fetchExistingTemplateNames(): Promise<Set<string>> {
  const names = new Set<string>()
  let page = 1
  let totalPages: number
  do {
    const data = await listTemplates({ includeArchived: true, page, pageSize: 100 })
    for (const item of data.items) names.add(item.name.trim().toLowerCase())
    totalPages = Math.max(1, data.totalPages)
    page += 1
  } while (page <= totalPages)
  return names
}

export async function previewStarterPack(pack: StarterPack): Promise<StarterPackPreview> {
  const [existingExercises, existingTemplates] = await Promise.all([
    fetchExistingExercises(),
    fetchExistingTemplateNames(),
  ])
  let existingExerciseCount = 0
  let existingArchivedExerciseCount = 0
  for (const ex of pack.exercises) {
    const found = existingExercises.get(ex.name.trim().toLowerCase())
    if (found?.isActive) existingExerciseCount += 1
    else if (found && !found.isActive) existingArchivedExerciseCount += 1
  }
  return {
    exerciseCount: pack.exercises.length,
    templateCount: pack.templates.length,
    verifiedVideoCount: pack.exercises.filter((x) => x.videoSource.verified).length,
    searchLinkCount: pack.exercises.filter((x) => !x.videoSource.verified).length,
    existingExerciseCount,
    existingArchivedExerciseCount,
    existingTemplateCount: pack.templates.filter((tpl) => existingTemplates.has(tpl.name.trim().toLowerCase())).length,
  }
}

function errorDetail(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.status === 429) return 'rate_limited'
    return firstApiError(err.payload) ?? `HTTP ${err.status}`
  }
  return 'request_failed'
}

async function withRateBackoff<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn()
  } catch (err) {
    if (err instanceof ApiError && err.status === 429) {
      await new Promise((resolve) => setTimeout(resolve, 1500))
      return fn()
    }
    throw err
  }
}

async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  worker: (item: T) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length)
  let cursor = 0
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor
      cursor += 1
      results[index] = await worker(items[index])
    }
  })
  await Promise.all(workers)
  return results
}

/**
 * Idempotent, non-destructive import through the existing coach APIs.
 * Existing names (including archived exercises) are never overwritten or restored.
 */
export async function importStarterPack(
  pack: StarterPack,
  options: {
    retryExercises?: string[]
    retryTemplates?: string[]
    onProgress?: (progress: ImportProgress) => void
  } = {},
): Promise<ImportResult> {
  const [existingExercises, existingTemplates] = await Promise.all([
    fetchExistingExercises(),
    fetchExistingTemplateNames(),
  ])
  const retryExerciseNames = new Set((options.retryExercises ?? []).map((x) => x.trim().toLowerCase()))
  const retryTemplateNames = new Set((options.retryTemplates ?? []).map((x) => x.trim().toLowerCase()))
  const isRetry = retryExerciseNames.size > 0 || retryTemplateNames.size > 0

  const exerciseResults: ImportItemResult[] = []
  const templateResults: ImportItemResult[] = []
  const total = pack.exercises.length + pack.templates.length
  let done = 0
  const tick = (current: string) => options.onProgress?.({ done, total, current })

  const exerciseQueue = isRetry
    ? pack.exercises.filter((ex) => retryExerciseNames.has(ex.name.trim().toLowerCase()))
    : pack.exercises

  const createdExercises = await mapWithConcurrency(exerciseQueue, 4, async (ex) => {
    const key = ex.name.trim().toLowerCase()
    const existing = existingExercises.get(key)
    done += 1
    tick(ex.name)
    if (existing) {
      if (isRetry && !retryExerciseNames.has(key)) {
        return { name: ex.name, status: 'skipped' as const, reason: 'exists' as const }
      }
      return {
        name: ex.name,
        status: 'skipped' as const,
        reason: existing.isActive ? ('exists' as const) : ('existsArchived' as const),
      }
    }
    try {
      const created = await withRateBackoff(() => createExercise({
        name: ex.name,
        muscleGroup: ex.muscleGroup,
        equipment: ex.equipment || null,
        instructions: ex.instructions || null,
        videoUrl: ex.videoUrl || null,
      }))
      existingExercises.set(key, { name: created.name, id: created.id, isActive: created.isActive })
      return { name: ex.name, status: 'created' as const, reason: 'created' as const }
    } catch (err) {
      return { name: ex.name, status: 'failed' as const, reason: 'error' as const, detail: errorDetail(err) }
    }
  })
  exerciseResults.push(...createdExercises)
  if (!isRetry) {
    for (const ex of pack.exercises) {
      if (!exerciseQueue.includes(ex)) {
        const existing = existingExercises.get(ex.name.trim().toLowerCase())
        exerciseResults.push({
          name: ex.name,
          status: 'skipped',
          reason: existing && !existing.isActive ? 'existsArchived' : 'exists',
        })
      }
    }
    exerciseResults.sort((a, b) =>
      pack.exercises.findIndex((x) => x.name === a.name) - pack.exercises.findIndex((x) => x.name === b.name),
    )
  }

  const templateQueue = isRetry
    ? pack.templates.filter((tpl) => retryTemplateNames.has(tpl.name.trim().toLowerCase()))
    : pack.templates

  for (const tpl of templateQueue) {
    done += 1
    tick(tpl.name)
    const key = tpl.name.trim().toLowerCase()
    if (existingTemplates.has(key)) {
      templateResults.push({ name: tpl.name, status: 'skipped', reason: 'templateExists' })
      continue
    }
    const days: UpsertDay[] = []
    let missingName: string | null = null
    for (const [dayIndex, day] of tpl.days.entries()) {
      const exercises = day.exercises.map((row, exIndex) => {
        const found = existingExercises.get(row.exerciseName.trim().toLowerCase())
        if (!found) missingName = row.exerciseName
        return {
          order: exIndex,
          exerciseId: found?.id ?? null,
          exerciseName: found ? null : row.exerciseName,
          sets: row.sets,
          repsMin: row.repsMin,
          repsMax: row.repsMax,
          durationSeconds: null,
          restSeconds: row.restSeconds,
          targetRpe: row.targetRpe,
          tempo: row.tempo,
          supersetGroup: row.supersetGroup,
          notes: row.notes,
        }
      })
      days.push({ order: dayIndex, name: day.name, notes: day.notes || null, exercises })
    }
    if (missingName) {
      templateResults.push({
        name: tpl.name,
        status: 'failed',
        reason: 'missingExercise',
        detail: missingName,
      })
      continue
    }
    try {
      const payload: UpsertTemplateInput = {
        name: tpl.name,
        description: tpl.description || null,
        days,
      }
      await withRateBackoff(() => createTemplate(payload))
      existingTemplates.add(key)
      templateResults.push({ name: tpl.name, status: 'created', reason: 'created' })
    } catch (err) {
      templateResults.push({ name: tpl.name, status: 'failed', reason: 'error', detail: errorDetail(err) })
    }
  }
  if (!isRetry) {
    for (const tpl of pack.templates) {
      if (!templateQueue.includes(tpl)) {
        templateResults.push({ name: tpl.name, status: 'skipped', reason: 'templateExists' })
      }
    }
    templateResults.sort((a, b) =>
      pack.templates.findIndex((x) => x.name === a.name) - pack.templates.findIndex((x) => x.name === b.name),
    )
  }

  return { exercises: exerciseResults, templates: templateResults }
}
