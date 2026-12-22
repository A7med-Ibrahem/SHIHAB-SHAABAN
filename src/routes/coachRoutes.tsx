import { Route } from 'react-router-dom'
import { CoachOverviewPage } from '@/pages/coach/CoachOverviewPage'
import { CoachContactInboxPage } from '@/pages/coach/CoachContactInboxPage'
import { CoachClientsPage } from '@/pages/coach/CoachClientsPage'
import { CoachClientProfilePage } from '@/pages/coach/CoachClientProfilePage'
import { CoachSubscriptionsPage } from '@/pages/coach/CoachSubscriptionsPage'
import { CoachPaymentsPage } from '@/pages/coach/CoachPaymentsPage'
import { placeholderRoute } from './placeholderRoute'
import { routePaths } from './routePaths'

const { coach: paths } = routePaths

/** Coach area routes, nested under /coach and CoachLayout. */
export const coachRoutes = [
  <Route key="overview" index element={<CoachOverviewPage />} />,
  <Route key="contact-messages" path={paths.contactMessages} element={<CoachContactInboxPage />} />,
  <Route key="clients" path={paths.clients} element={<CoachClientsPage />} />,
  <Route key="client-profile" path={paths.clientProfile} element={<CoachClientProfilePage />} />,
  placeholderRoute({
    key: 'applications',
    path: paths.applications,
    titleKey: 'navigation:applications',
  }),
  placeholderRoute({ key: 'calendar', path: paths.calendar, titleKey: 'navigation:calendar' }),
  placeholderRoute({ key: 'workouts', path: paths.workouts, titleKey: 'navigation:workouts' }),
  placeholderRoute({
    key: 'workout-builder',
    path: paths.workoutBuilder,
    titleKey: 'navigation:workoutBuilder',
  }),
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
  <Route key="subscriptions" path={paths.subscriptions} element={<CoachSubscriptionsPage />} />,
  <Route key="payments" path={paths.payments} element={<CoachPaymentsPage />} />,
  placeholderRoute({
    key: 'analytics',
    path: paths.analytics,
    titleKey: 'navigation:analytics',
  }),
  placeholderRoute({ key: 'settings', path: paths.settings, titleKey: 'navigation:settings' }),
]
