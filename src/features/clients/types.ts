export type ClientGoal =
  | 'FatLoss'
  | 'MuscleGain'
  | 'Maintenance'
  | 'Strength'
  | 'GeneralFitness'
  | 'Other'

export type ExperienceLevel = 'Beginner' | 'Intermediate' | 'Advanced'
export type TrainingLocation = 'Gym' | 'Home' | 'Both'

export type ClientEditableFields = {
  fullName: string
  phoneNumber: string | null
  dateOfBirth: string | null
  gender: string | null
  heightCm: number | null
  primaryGoal: ClientGoal | null
  goalDetails: string | null
  experienceLevel: ExperienceLevel | null
  trainingLocation: TrainingLocation | null
  trainingDaysPerWeek: number | null
  healthNotes: string | null
  whatsappNumber: string | null
  emergencyContactName: string | null
  emergencyContactPhone: string | null
}

export type ClientListItem = {
  id: string
  fullName: string
  email: string
  phoneNumber?: string | null
  isActive: boolean
  createdAtUtc: string
}

/** Coach-facing profile. CoachNotes is included here only; clients never receive it. */
export type ClientProfile = ClientEditableFields & {
  id: string
  email: string
  coachNotes: string | null
  isActive: boolean
  createdAtUtc: string
  updatedAtUtc: string
}

export type PagedClients = {
  items: ClientListItem[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}

export type ClientListQuery = {
  search?: string
  status?: '' | 'active' | 'inactive'
  sort?: 'newest' | 'oldest'
  page?: number
  pageSize?: number
}

export type CreateClientPayload = ClientEditableFields & {
  email: string
  temporaryPassword: string
  coachNotes: string | null
}

export type UpdateClientPayload = ClientEditableFields & {
  email: string
  coachNotes: string | null
}

export type ResetClientPasswordResponse = {
  clientId: string
  temporaryPassword: string
}
