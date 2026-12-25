import { Route } from 'react-router-dom'
import { lazyPage } from './lazyRoute'
import { placeholderRoute } from './placeholderRoute'
import { routePaths } from './routePaths'

const { coach: paths } = routePaths

/** Coach area routes, nested under /coach and CoachLayout. */
export const coachRoutes = [
  <Route
    key="overview"
    index
    element={lazyPage(() => import('@/pages/coach/CoachOverviewPage'), 'CoachOverviewPage')}
  />,
  <Route
    key="contact-messages"
    path={paths.contactMessages}
    element={lazyPage(() => import('@/pages/coach/CoachContactInboxPage'), 'CoachContactInboxPage')}
  />,
  <Route
    key="clients"
    path={paths.clients}
    element={lazyPage(() => import('@/pages/coach/CoachClientsPage'), 'CoachClientsPage')}
  />,
  <Route
    key="client-profile"
    path={paths.clientProfile}
    element={lazyPage(() => import('@/pages/coach/CoachClientProfilePage'), 'CoachClientProfilePage')}
  />,
  placeholderRoute({
    key: 'applications',
    path: paths.applications,
    titleKey: 'navigation:applications',
  }),
  placeholderRoute({ key: 'calendar', path: paths.calendar, titleKey: 'navigation:calendar' }),
  <Route
    key="workouts"
    path={paths.workouts}
    element={lazyPage(() => import('@/pages/coach/CoachWorkoutsPage'), 'CoachWorkoutsPage')}
  />,
  <Route
    key="workout-builder"
    path={paths.workoutBuilder}
    element={lazyPage(() => import('@/pages/coach/CoachWorkoutBuilderPage'), 'CoachWorkoutBuilderPage')}
  />,
  placeholderRoute({
    key: 'nutrition',
    path: paths.nutrition,
    titleKey: 'navigation:nutrition',
  }),
  placeholderRoute({
    key: 'nutrition-builder',
    path: paths.nutritionBuilder,
    titleKey: 'navigation:nutritionBuilder',
  }),
  placeholderRoute({
    key: 'assessments',
    path: paths.assessments,
    titleKey: 'navigation:assessments',
  }),
  placeholderRoute({ key: 'progress', path: paths.progress, titleKey: 'navigation:progress' }),
  placeholderRoute({
    key: 'transformations',
    path: paths.transformations,
    titleKey: 'navigation:transformations',
  }),
  <Route
    key="subscriptions"
    path={paths.subscriptions}
    element={lazyPage(() => import('@/pages/coach/CoachSubscriptionsPage'), 'CoachSubscriptionsPage')}
  />,
  <Route
    key="payments"
    path={paths.payments}
    element={lazyPage(() => import('@/pages/coach/CoachPaymentsPage'), 'CoachPaymentsPage')}
  />,
  placeholderRoute({
    key: 'analytics',
    path: paths.analytics,
    titleKey: 'navigation:analytics',
  }),
  placeholderRoute({ key: 'settings', path: paths.settings, titleKey: 'navigation:settings' }),
]
