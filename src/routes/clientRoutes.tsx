import { Route } from 'react-router-dom'
import { lazyPage } from './lazyRoute'
import { placeholderRoute } from './placeholderRoute'
import { routePaths } from './routePaths'

const { client: paths } = routePaths

/** Client area routes, nested under /client and ClientLayout. */
export const clientRoutes = [
  <Route
    key="overview"
    index
    element={lazyPage(() => import('@/pages/client/ClientDashboardPage'), 'ClientDashboardPage')}
  />,
  placeholderRoute({
    key: 'assessment',
    path: paths.assessment,
    titleKey: 'navigation:assessment',
  }),
  <Route
    key="workout"
    path={paths.workout}
    element={lazyPage(() => import('@/pages/client/ClientWorkoutPage'), 'ClientWorkoutPage')}
  />,
  <Route
    key="workout-history"
    path={paths.workoutHistory}
    element={lazyPage(() => import('@/pages/client/ClientWorkoutHistoryPage'), 'ClientWorkoutHistoryPage')}
  />,
  placeholderRoute({
    key: 'nutrition',
    path: paths.nutrition,
    titleKey: 'navigation:myNutrition',
  }),
  placeholderRoute({ key: 'water', path: paths.water, titleKey: 'navigation:water' }),
  placeholderRoute({ key: 'progress', path: paths.progress, titleKey: 'navigation:progress' }),
  placeholderRoute({ key: 'check-ins', path: paths.checkIns, titleKey: 'navigation:checkIns' }),
  <Route
    key="subscription"
    path={paths.subscription}
    element={lazyPage(() => import('@/pages/client/ClientSubscriptionPage'), 'ClientSubscriptionPage')}
  />,
  <Route
    key="profile"
    path={paths.profile}
    element={lazyPage(() => import('@/pages/client/ClientProfilePage'), 'ClientProfilePage')}
  />,
]
