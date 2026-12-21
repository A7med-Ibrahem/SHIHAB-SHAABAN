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

/** Client-facing profile. CoachNotes is deliberately absent from this contract. */
export type ClientSelfProfile = ClientEditableFields & {
  id: string
  email: string
  isActive: boolean
  createdAtUtc: string
  updatedAtUtc: string
}

export type UpdateClientSelfProfilePayload = ClientEditableFields

export type ClientDashboardProfile = ClientSelfProfile

export type ClientProfileCompletionItem = {
  key: string
  completed: boolean
}

export type ClientProfileCompletion = {
  percentage: number
  completedCount: number
  totalCount: number
  items: ClientProfileCompletionItem[]
}

export type ClientDashboardDto = {
  profile: ClientDashboardProfile
  profileCompletion: ClientProfileCompletion
}
