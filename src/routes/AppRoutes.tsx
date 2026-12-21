import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { RouteErrorPage } from '@/components/common/RouteErrorPage'
import { CoachLayout } from '@/layouts/coach/CoachLayout'
import { ClientLayout } from '@/layouts/client/ClientLayout'
import { PublicLayout } from '@/layouts/public/PublicLayout'
import { ChangePasswordPage } from '@/pages/public/ChangePasswordPage'
import { LoginPage } from '@/pages/public/LoginPage'
import { NotFoundPage } from '@/pages/public/NotFoundPage'
import { clientRoutes } from './clientRoutes'
import { coachRoutes } from './coachRoutes'
import { GuestRoute } from './guards/GuestRoute'
import { MustChangePasswordGuard } from './guards/MustChangePasswordGuard'
import { ProtectedRoute } from './guards/ProtectedRoute'
import { publicRoutes } from './publicRoutes'
import { routePaths } from './routePaths'

// Vite replaces import.meta.env.DEV with false in production, so this entire
// branch (including the dynamic import) is removed from production output.
const devShowcaseRoute = import.meta.env.DEV
  ? (() => {
      const ComponentShowcase = lazy(() => import('@/dev/ComponentShowcase'))
      return (
        <Route
          path="/dev/components"
          element={
            <Suspense fallback={null}>
              <ComponentShowcase />
            </Suspense>
          }
        />
      )
    })()
  : null

const devTransformationPreviewRoute = import.meta.env.DEV
  ? (() => {
      const TransformationPreview = lazy(() => import('@/dev/TransformationPreview'))
      return (
        <Route
          path="/dev/transformations"
          element={
            <Suspense fallback={null}>
              <TransformationPreview />
            </Suspense>
          }
        />
      )
    })()
  : null

export function AppRoutes() {
  return (
    <Routes>
      <Route errorElement={<RouteErrorPage />}>
        <Route element={<MustChangePasswordGuard />}>
          <Route element={<PublicLayout />}>
            {publicRoutes}
          </Route>

          <Route
            path={routePaths.public.login}
            element={
              <GuestRoute>
                <LoginPage />
              </GuestRoute>
            }
          />

          <Route
            path={routePaths.coach.root}
            element={
              <ProtectedRoute allowedRoles={['coach']}>
                <CoachLayout />
              </ProtectedRoute>
            }
          >
            {coachRoutes}
          </Route>

          <Route
            path={routePaths.client.root}
            element={
              <ProtectedRoute allowedRoles={['client']}>
                <ClientLayout />
              </ProtectedRoute>
            }
          >
            {clientRoutes}
          </Route>

          {devShowcaseRoute}
          {devTransformationPreviewRoute}

          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route
          path={routePaths.public.changePassword}
          element={
            <ProtectedRoute allowedRoles={['coach', 'client']}>
              <ChangePasswordPage />
            </ProtectedRoute>
          }
        />
      </Route>
    </Routes>
  )
}
