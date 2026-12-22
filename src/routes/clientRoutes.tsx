import { Route } from 'react-router-dom'
import { ClientDashboardPage } from '@/pages/client/ClientDashboardPage'
import { ClientProfilePage } from '@/pages/client/ClientProfilePage'
import { ClientSubscriptionPage } from '@/pages/client/ClientSubscriptionPage'
import { placeholderRoute } from './placeholderRoute'
import { routePaths } from './routePaths'

const { client: paths } = routePaths

/** Client area routes, nested under /client and ClientLayout. */
export const clientRoutes = [
  <Route key="overview" index element={<ClientDashboardPage />} />,
  placeholderRoute({
    key: 'assessment',
    path: paths.assessment,
    titleKey: 'navigation:assessment',
  }),
  placeholderRoute({ key: 'workout', path: paths.workout, titleKey: 'navigation:myWorkout' }),
  placeholderRoute({
    key: 'workout-history',
    path: paths.workoutHistory,
    titleKey: 'navigation:workoutHistory',
  }),
  placeholderRoute({
    key: 'nutrition',
    path: paths.nutrition,
    titleKey: 'navigation:myNutrition',
  }),
  placeholderRoute({ key: 'water', path: paths.water, titleKey: 'navigation:water' }),
  placeholderRoute({ key: 'progress', path: paths.progress, titleKey: 'navigation:progress' }),
  placeholderRoute({ key: 'check-ins', path: paths.checkIns, titleKey: 'navigation:checkIns' }),
  <Route key="subscription" path={paths.subscription} element={<ClientSubscriptionPage />} />,
  <Route key="profile" path={paths.profile} element={<ClientProfilePage />} />,
]

