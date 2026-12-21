import { apiRequest } from '@/lib/api/client'
import { getStoredRefreshToken } from './authStorage'

export type ChangePasswordPayload = {
  currentPassword: string
  newPassword: string
  refreshToken?: string | null
}

export function changePassword(payload: ChangePasswordPayload): Promise<void> {
  return apiRequest<void>('/api/v1/auth/change-password', {
    method: 'POST',
    body: {
      currentPassword: payload.currentPassword,
      newPassword: payload.newPassword,
      refreshToken: payload.refreshToken ?? getStoredRefreshToken(),
    },
    skipAuthRefresh: true,
  })
}
