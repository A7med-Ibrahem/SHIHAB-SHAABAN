/** Centralized route paths. Child routes use these absolute paths so links and
 * route definitions never drift apart. */
export const routePaths = {
  public: {
    home: '/',
    about: '/about',
    services: '/services',
    programs: '/programs',
    transformations: '/transformations',
    testimonials: '/testimonials',
    pricing: '/pricing',
    contact: '/contact',
    login: '/login',
    changePassword: '/change-password',
  },
  coach: {
    root: '/coach',
    contactMessages: '/coach/contact-messages',
    transformations: '/coach/transformations',
    clients: '/coach/clients',
    clientProfile: '/coach/clients/:clientId',
    applications: '/coach/applications',
    calendar: '/coach/calendar',
    workouts: '/coach/workouts',
    workoutBuilder: '/coach/workouts/builder',
    nutrition: '/coach/nutrition',
    nutritionBuilder: '/coach/nutrition/builder',
    assessments: '/coach/assessments',
    progress: '/coach/progress',
    subscriptions: '/coach/subscriptions',
    payments: '/coach/payments',
    analytics: '/coach/analytics',
    settings: '/coach/settings',
  },
  client: {
    root: '/client',
    assessment: '/client/assessment',
    workout: '/client/workout',
    workoutHistory: '/client/workout/history',
    nutrition: '/client/nutrition',
    water: '/client/water',
    progress: '/client/progress',
    checkIns: '/client/check-ins',
    subscription: '/client/subscription',
    profile: '/client/profile',
  },
} as const

export function toCoachClientProfile(clientId: string): string {
  return `${routePaths.coach.clients}/${encodeURIComponent(clientId)}`
}

export function toWorkoutBuilder(params: {
  mode: 'template' | 'plan'
  templateId?: string
  planId?: string
  clientId?: string
}): string {
  const sp = new URLSearchParams({ mode: params.mode })
  if (params.templateId) sp.set('templateId', params.templateId)
  if (params.planId) sp.set('planId', params.planId)
  if (params.clientId) sp.set('clientId', params.clientId)
  return `${routePaths.coach.workoutBuilder}?${sp.toString()}`
}
