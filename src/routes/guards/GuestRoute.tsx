import type { PropsWithChildren } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '@/features/auth/useAuth'
import { routePaths } from '../routePaths'

export function GuestRoute({ children }: PropsWithChildren) {
  const { state } = useAuth()

  if (state.status === 'pending') return null
  if (state.status === 'authenticated') {
    const target = state.user.role === 'coach' ? routePaths.coach.root : routePaths.client.root
    return <Navigate to={target} replace />
  }

  return <>{children}</>
}
