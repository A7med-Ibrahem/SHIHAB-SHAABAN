import { apiRequest } from '@/lib/api/client'
import type {
  ClientListQuery,
  ClientProfile,
  CreateClientPayload,
  PagedClients,
  ResetClientPasswordResponse,
  UpdateClientPayload,
} from './types'

function buildQuery(query: ClientListQuery): string {
  const params = new URLSearchParams()
  if (query.search?.trim()) params.set('search', query.search.trim())
  if (query.status) params.set('status', query.status)
  if (query.sort) params.set('sort', query.sort)
  if (query.page) params.set('page', String(query.page))
  if (query.pageSize) params.set('pageSize', String(query.pageSize))
  const qs = params.toString()
  return qs ? `?${qs}` : ''
}

export function listClients(query: ClientListQuery, signal?: AbortSignal): Promise<PagedClients> {
  return apiRequest<PagedClients>(`/api/v1/coach/clients${buildQuery(query)}`, { signal })
}

export function getClient(id: string, signal?: AbortSignal): Promise<ClientProfile> {
  return apiRequest<ClientProfile>(`/api/v1/coach/clients/${encodeURIComponent(id)}`, { signal })
}

export function createClient(payload: CreateClientPayload): Promise<ClientProfile> {
  return apiRequest<ClientProfile>('/api/v1/coach/clients', { method: 'POST', body: payload })
}

export function updateClient(id: string, payload: UpdateClientPayload): Promise<ClientProfile> {
  return apiRequest<ClientProfile>(`/api/v1/coach/clients/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: payload,
  })
}

export function updateClientStatus(id: string, isActive: boolean): Promise<ClientProfile> {
  return apiRequest<ClientProfile>(`/api/v1/coach/clients/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: { isActive },
  })
}

export function resetClientPassword(id: string): Promise<ResetClientPasswordResponse> {
  return apiRequest<ResetClientPasswordResponse>(`/api/v1/coach/clients/${encodeURIComponent(id)}/reset-password`, {
    method: 'POST',
  })
}
