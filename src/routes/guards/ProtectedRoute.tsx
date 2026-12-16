import type { PropsWithChildren } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { RoutePlaceholder } from '@/components/common/RoutePlaceholder'
import { useAuth } from '@/features/auth/useAuth'
import type { UserRole } from '@/features/auth/types'
import { routePaths } from '../routePaths'

interface ProtectedRouteProps extends PropsWithChildren {
  readonly allowedRoles: readonly UserRole[]
}

/**
 * Frontend UX guard only. Real authorization is enforced by the backend.
 */
export function ProtectedRoute({ allowedRoles, children }: ProtectedRouteProps) {
  const { state } = useAuth()
  const location = useLocation()

  if (state.status === 'pending') {
    return <RoutePlaceholder titleKey="common:loading" />
  }

  if (state.status !== 'authenticated') {
    return <Navigate to={routePaths.public.login} replace state={{ from: location }} />
  }

  if (!allowedRoles.includes(state.user.role)) {
    const fallback = state.user.role === 'coach' ? routePaths.coach.root : routePaths.client.root
    return <Navigate to={fallback} replace />
  }

  return <>{children}</>
}
