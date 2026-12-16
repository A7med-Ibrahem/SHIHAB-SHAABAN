import type { LucideIcon } from 'lucide-react'
import {
  CalendarDays,
  ChartColumn,
  ClipboardCheck,
  Dumbbell,
  Image,
  Inbox,
  LayoutDashboard,
  MessageSquare,
  Receipt,
  Settings,
  TrendingUp,
  Users,
  Utensils,
  Wallet,
} from 'lucide-react'
import { matchPath } from 'react-router-dom'
import { routePaths } from '@/routes/routePaths'

export interface CoachNavItem {
  readonly key: string
  readonly labelKey: string
  readonly titleKey: string
  readonly icon: LucideIcon
  readonly to: string
  readonly matchPaths: readonly string[]
}

export interface CoachNavGroup {
  readonly key: string
  readonly labelKey: string
  readonly items: readonly CoachNavItem[]
}

interface CoachRouteDescriptor {
  readonly pattern: string
  readonly titleKey: string
  readonly groupLabelKey: string
}

const paths = routePaths.coach

export const coachNavGroups: readonly CoachNavGroup[] = [
  {
    key: 'overview',
    labelKey: 'coach:groups.overview',
    items: [
      {
        key: 'dashboard',
        labelKey: 'coach:items.dashboard',
        titleKey: 'coach:titles.dashboard',
        icon: LayoutDashboard,
        to: paths.root,
        matchPaths: [paths.root],
      },
      {
        key: 'contactMessages',
        labelKey: 'coach:items.contactInbox',
        titleKey: 'coach:titles.contactInbox',
        icon: MessageSquare,
        to: paths.contactMessages,
        matchPaths: [paths.contactMessages],
      },
      {
        key: 'calendar',
        labelKey: 'coach:items.calendar',
        titleKey: 'coach:titles.calendar',
        icon: CalendarDays,
        to: paths.calendar,
        matchPaths: [paths.calendar],
      },
    ],
  },
  {
    key: 'clientManagement',
    labelKey: 'coach:groups.clientManagement',
    items: [
      {
        key: 'clients',
        labelKey: 'coach:items.allClients',
        titleKey: 'coach:titles.clients',
        icon: Users,
        to: paths.clients,
        matchPaths: [paths.clients, paths.clientProfile],
      },
      {
        key: 'applications',
        labelKey: 'coach:items.applications',
        titleKey: 'coach:titles.applications',
        icon: Inbox,
        to: paths.applications,
        matchPaths: [paths.applications],
      },
      {
        key: 'subscriptions',
        labelKey: 'coach:items.subscriptions',
        titleKey: 'coach:titles.subscriptions',
        icon: Wallet,
        to: paths.subscriptions,
        matchPaths: [paths.subscriptions],
      },
      {
        key: 'payments',
        labelKey: 'coach:items.payments',
        titleKey: 'coach:titles.payments',
        icon: Receipt,
        to: paths.payments,
        matchPaths: [paths.payments],
      },
    ],
  },
  {
    key: 'coachingTools',
    labelKey: 'coach:groups.coachingTools',
    items: [
      {
        key: 'workouts',
        labelKey: 'coach:items.trainingPrograms',
        titleKey: 'coach:titles.workouts',
        icon: Dumbbell,
        to: paths.workouts,
        matchPaths: [paths.workouts, paths.workoutBuilder],
      },
      {
        key: 'nutrition',
        labelKey: 'coach:items.nutritionPlans',
        titleKey: 'coach:titles.nutrition',
        icon: Utensils,
        to: paths.nutrition,
        matchPaths: [paths.nutrition, paths.nutritionBuilder],
      },
      {
        key: 'assessments',
        labelKey: 'coach:items.assessments',
        titleKey: 'coach:titles.assessments',
        icon: ClipboardCheck,
        to: paths.assessments,
        matchPaths: [paths.assessments],
      },
      {
        key: 'progress',
        labelKey: 'coach:items.progress',
        titleKey: 'coach:titles.progress',
        icon: TrendingUp,
        to: paths.progress,
        matchPaths: [paths.progress],
      },
      {
        key: 'transformations',
        labelKey: 'coach:items.transformations',
        titleKey: 'coach:titles.transformations',
        icon: Image,
        to: paths.transformations,
        matchPaths: [paths.transformations],
      },
    ],
  },
  {
    key: 'business',
    labelKey: 'coach:groups.business',
    items: [
      {
        key: 'analytics',
        labelKey: 'coach:items.analytics',
        titleKey: 'coach:titles.analytics',
        icon: ChartColumn,
        to: paths.analytics,
        matchPaths: [paths.analytics],
      },
      {
        key: 'settings',
        labelKey: 'coach:items.settings',
        titleKey: 'coach:titles.settings',
        icon: Settings,
        to: paths.settings,
        matchPaths: [paths.settings],
      },
    ],
  },
]

export const coachNavItems: readonly CoachNavItem[] = coachNavGroups.flatMap(
  (group) => group.items,
)

const childRouteDescriptors: readonly CoachRouteDescriptor[] = [
  {
    pattern: paths.clientProfile,
    titleKey: 'coach:titles.clientDetails',
    groupLabelKey: 'coach:groups.clientManagement',
  },
  {
    pattern: paths.workoutBuilder,
    titleKey: 'coach:titles.workoutBuilder',
    groupLabelKey: 'coach:groups.coachingTools',
  },
  {
    pattern: paths.nutritionBuilder,
    titleKey: 'coach:titles.nutritionBuilder',
    groupLabelKey: 'coach:groups.coachingTools',
  },
]

const routeDescriptors: readonly CoachRouteDescriptor[] = [
  ...childRouteDescriptors,
  ...coachNavGroups.flatMap((group) =>
    group.items.map((item) => ({
      pattern: item.matchPaths[0] ?? item.to,
      titleKey: item.titleKey,
      groupLabelKey: group.labelKey,
    })),
  ),
]

const matches = (pattern: string, pathname: string): boolean =>
  matchPath({ path: pattern, end: true }, pathname) !== null

export function isCoachNavItemActive(item: CoachNavItem, pathname: string): boolean {
  return item.matchPaths.some((pattern) => matches(pattern, pathname))
}

export function resolveCoachRoute(pathname: string): CoachRouteDescriptor {
  return (
    routeDescriptors.find((descriptor) => matches(descriptor.pattern, pathname)) ?? {
      pattern: paths.root,
      titleKey: 'coach:titles.dashboard',
      groupLabelKey: 'coach:groups.overview',
    }
  )
}
