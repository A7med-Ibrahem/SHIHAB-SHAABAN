import type { PropsWithChildren } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/features/auth/useAuth'
import { routePaths } from '../routePaths'

/**
 * Frontend UX guard for a coach-forced password reset.
 * The backend still owns authorization; this only keeps the user in the
 * password-change screen until MustChangePassword is cleared.
 */
export function MustChangePasswordGuard({ children }: PropsWithChildren) {
  const { state } = useAuth()
  const location = useLocation()

  if (
    state.status === 'authenticated' &&
    state.user.mustChangePassword &&
    location.pathname !== routePaths.public.changePassword
  ) {
    return (
      <Navigate
        to={routePaths.public.changePassword}
        replace
        state={{ from: location }}
      />
    )
  }

  return <>{children ?? <Outlet />}</>
}
