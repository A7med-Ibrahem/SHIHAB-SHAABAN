import { apiRequest } from '@/lib/api/client'
import type { ClientDashboardDto, ClientSelfProfile, UpdateClientSelfProfilePayload } from './types'

export function getClientDashboard(): Promise<ClientDashboardDto> {
  return apiRequest<ClientDashboardDto>('/api/v1/client/dashboard')
}

export function getClientProfile(signal?: AbortSignal): Promise<ClientSelfProfile> {
  return apiRequest<ClientSelfProfile>('/api/v1/client/profile', { signal })
}

export function updateClientProfile(payload: UpdateClientSelfProfilePayload): Promise<ClientSelfProfile> {
  return apiRequest<ClientSelfProfile>('/api/v1/client/profile', {
    method: 'PUT',
    body: payload,
  })
}
