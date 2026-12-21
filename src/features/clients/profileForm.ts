import type {
  ClientEditableFields,
  ClientGoal,
  ExperienceLevel,
  TrainingLocation,
} from './types'

export type ClientFormState = {
  fullName: string
  email: string
  phoneNumber: string
  dateOfBirth: string
  gender: '' | 'male' | 'female' | 'other'
  heightCm: string
  primaryGoal: '' | ClientGoal
  goalDetails: string
  experienceLevel: '' | ExperienceLevel
  trainingLocation: '' | TrainingLocation
  trainingDaysPerWeek: string
  healthNotes: string
  whatsappNumber: string
  emergencyContactName: string
  emergencyContactPhone: string
  coachNotes: string
  temporaryPassword?: string
}

export type ClientFormErrors = Partial<Record<keyof ClientFormState, string>>

type Translate = (key: string) => string

export const emptyClientForm: ClientFormState = {
  fullName: '',
  email: '',
  phoneNumber: '',
  dateOfBirth: '',
  gender: '',
  heightCm: '',
  primaryGoal: '',
  goalDetails: '',
  experienceLevel: '',
  trainingLocation: '',
  trainingDaysPerWeek: '',
  healthNotes: '',
  whatsappNumber: '',
  emergencyContactName: '',
  emergencyContactPhone: '',
  coachNotes: '',
  temporaryPassword: '',
}

export function formToClientProfileFields(form: ClientFormState): ClientEditableFields {
  return {
    fullName: form.fullName.trim(),
    phoneNumber: form.phoneNumber.trim() || null,
    dateOfBirth: form.dateOfBirth || null,
    gender: form.gender || null,
    heightCm: form.heightCm.trim() === '' ? null : Number(form.heightCm),
    primaryGoal: form.primaryGoal || null,
    goalDetails: form.goalDetails.trim() || null,
    experienceLevel: form.experienceLevel || null,
    trainingLocation: form.trainingLocation || null,
    trainingDaysPerWeek: form.trainingDaysPerWeek.trim() === '' ? null : Number(form.trainingDaysPerWeek),
    healthNotes: form.healthNotes.trim() || null,
    whatsappNumber: form.whatsappNumber.trim() || null,
    emergencyContactName: form.emergencyContactName.trim() || null,
    emergencyContactPhone: form.emergencyContactPhone.trim() || null,
  }
}

export function clientFormFromProfile(
  profile: ClientEditableFields & { email?: string; coachNotes?: string | null },
): ClientFormState {
  const gender = profile.gender ?? ''
  return {
    ...emptyClientForm,
    fullName: profile.fullName ?? '',
    email: profile.email ?? '',
    phoneNumber: profile.phoneNumber ?? '',
    dateOfBirth: profile.dateOfBirth ?? '',
    gender: gender === 'male' || gender === 'female' || gender === 'other' ? gender : '',
    heightCm: profile.heightCm === null || profile.heightCm === undefined ? '' : String(profile.heightCm),
    primaryGoal: profile.primaryGoal ?? '',
    goalDetails: profile.goalDetails ?? '',
    experienceLevel: profile.experienceLevel ?? '',
    trainingLocation: profile.trainingLocation ?? '',
    trainingDaysPerWeek:
      profile.trainingDaysPerWeek === null || profile.trainingDaysPerWeek === undefined
        ? ''
        : String(profile.trainingDaysPerWeek),
    healthNotes: profile.healthNotes ?? '',
    whatsappNumber: profile.whatsappNumber ?? '',
    emergencyContactName: profile.emergencyContactName ?? '',
    emergencyContactPhone: profile.emergencyContactPhone ?? '',
    coachNotes: profile.coachNotes ?? '',
  }
}

export function validateClientForm(
  form: ClientFormState,
  t: Translate,
  options: { requireEmail?: boolean; requirePassword?: boolean } = {},
): ClientFormErrors {
  const next: ClientFormErrors = {}
  const name = form.fullName.trim()
  if (!name) next.fullName = t('coach:clients.validation.required')
  else if (name.length < 2) next.fullName = t('coach:clients.validation.nameMin')
  else if (name.length > 200) next.fullName = t('coach:clients.validation.nameMax')

  if (options.requireEmail) {
    const email = form.email.trim()
    if (!email) next.email = t('coach:clients.validation.required')
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 256) {
      next.email = t('coach:clients.validation.email')
    }
  }

  if (options.requirePassword) {
    const password = form.temporaryPassword ?? ''
    if (!password) next.temporaryPassword = t('coach:clients.validation.required')
    else if (password.length < 8) next.temporaryPassword = t('coach:clients.validation.passwordMin')
    else if (password.length > 128) next.temporaryPassword = t('coach:clients.validation.passwordMax')
  }

  if (form.phoneNumber.trim().length > 30) next.phoneNumber = t('coach:clients.validation.phoneMax')
  if (form.heightCm.trim()) {
    const height = Number(form.heightCm)
    if (!Number.isFinite(height) || height < 100 || height > 250) {
      next.heightCm = t('coach:clients.validation.heightRange')
    }
  }
  if (form.trainingDaysPerWeek.trim()) {
    const days = Number(form.trainingDaysPerWeek)
    if (!Number.isInteger(days) || days < 1 || days > 7) {
      next.trainingDaysPerWeek = t('coach:clients.validation.daysRange')
    }
  }
  if (form.goalDetails.trim().length > 1000) next.goalDetails = t('coach:clients.validation.goalDetailsMax')
  if (form.healthNotes.trim().length > 2000) next.healthNotes = t('coach:clients.validation.healthNotesMax')
  if (form.whatsappNumber.trim().length > 30) next.whatsappNumber = t('coach:clients.validation.whatsappMax')
  if (form.emergencyContactName.trim().length > 200) {
    next.emergencyContactName = t('coach:clients.validation.emergencyNameMax')
  }
  if (form.emergencyContactPhone.trim().length > 30) {
    next.emergencyContactPhone = t('coach:clients.validation.emergencyPhoneMax')
  }
  if (form.coachNotes.trim().length > 4000) next.coachNotes = t('coach:clients.validation.notesMax')

  return next
}
