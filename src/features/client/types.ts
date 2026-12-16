export type ClientDashboardProfile = {
  id: string
  fullName: string
  email: string
  phoneNumber: string | null
  dateOfBirth: string | null
  gender: string | null
  isActive: boolean
  createdAtUtc: string
  updatedAtUtc: string
}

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
