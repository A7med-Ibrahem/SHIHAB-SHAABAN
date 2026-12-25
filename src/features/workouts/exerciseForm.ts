import type { TFunction } from 'i18next'
import type { ApiErrorPayload } from '@/lib/api/client'
import { apiFieldErrors } from '@/lib/api/fieldErrors'
import { type ExerciseInput, type MuscleGroup } from './types'

export type ExerciseFormState = {
  name: string
  muscleGroup: MuscleGroup
  equipment: string
  instructions: string
  videoUrl: string
}

export type ExerciseFormErrors = Partial<Record<'name' | 'videoUrl' | 'form', string>>

export const emptyExerciseForm: ExerciseFormState = {
  name: '',
  muscleGroup: 'Other',
  equipment: '',
  instructions: '',
  videoUrl: '',
}

export function isValidHttpUrl(value: string): boolean {
  try {
    const url = new URL(value.trim())
    return (url.protocol === 'http:' || url.protocol === 'https:') && Boolean(url.hostname)
  } catch {
    return false
  }
}

export function exerciseFormToPayload(form: ExerciseFormState): ExerciseInput {
  return {
    name: form.name.trim(),
    muscleGroup: form.muscleGroup,
    equipment: form.equipment.trim() || null,
    instructions: form.instructions.trim() || null,
    videoUrl: form.videoUrl.trim() || null,
  }
}

export function validateExerciseVideoUrl(videoUrl: string, t: TFunction): ExerciseFormErrors {
  const errors: ExerciseFormErrors = {}
  if (videoUrl.trim() && !isValidHttpUrl(videoUrl)) {
    errors.videoUrl = t('phase3:library.validation.videoInvalid')
  }
  return errors
}

export function validateExerciseForm(
  form: ExerciseFormState,
  t: TFunction,
): ExerciseFormErrors {
  const errors = validateExerciseVideoUrl(form.videoUrl, t)
  if (form.name.trim().length < 2) errors.name = t('phase3:library.validation.nameRequired')
  return errors
}

export function mapExerciseServerErrors(payload: ApiErrorPayload | null | undefined): ExerciseFormErrors {
  return apiFieldErrors<'name' | 'videoUrl'>(payload)
}
