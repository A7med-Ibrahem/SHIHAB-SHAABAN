import { apiRequest } from '@/lib/api/client'
import type { ClientDashboardDto } from './types'

export function getClientDashboard(): Promise<ClientDashboardDto> {
  return apiRequest<ClientDashboardDto>('/api/v1/client/dashboard')
}
