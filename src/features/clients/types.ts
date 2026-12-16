export type ClientListItem = {
  id: string
  fullName: string
  email: string
  phoneNumber?: string | null
  isActive: boolean
  createdAtUtc: string
}

export type ClientProfile = {
  id: string
  fullName: string
  email: string
  phoneNumber?: string | null
  dateOfBirth?: string | null
  gender?: string | null
  coachNotes?: string | null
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

export type CreateClientPayload = {
  fullName: string
  email: string
  temporaryPassword: string
  phoneNumber?: string | null
  dateOfBirth?: string | null
  gender?: string | null
  coachNotes?: string | null
}

export type UpdateClientPayload = {
  fullName: string
  email: string
  phoneNumber?: string | null
  dateOfBirth?: string | null
  gender?: string | null
  coachNotes?: string | null
}
