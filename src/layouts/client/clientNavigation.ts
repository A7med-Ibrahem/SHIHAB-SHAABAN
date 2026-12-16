import type { LucideIcon } from 'lucide-react'
import {
  CalendarCheck2,
  ClipboardList,
  Clock3,
  CreditCard,
  Droplets,
  Dumbbell,
  LayoutDashboard,
  Salad,
  TrendingUp,
  UserRound,
} from 'lucide-react'
import { matchPath } from 'react-router-dom'
import { routePaths } from '@/routes/routePaths'

export interface ClientNavItem {
  readonly key: string
  readonly labelKey: string
  readonly shortLabelKey: string
  readonly titleKey: string
  readonly icon: LucideIcon
  readonly to: string
  /** Exact route patterns that keep this item active. */
  readonly matchPaths: readonly string[]
  /** Primary destinations are promoted to the mobile bottom bar. */
  readonly primary?: boolean
}

export interface ClientNavGroup {
  readonly key: string
  readonly labelKey: string
  readonly items: readonly ClientNavItem[]
}

interface ClientRouteDescriptor {
  readonly pattern: string
  readonly titleKey: string
  readonly groupLabelKey: string
}

const paths = routePaths.client

/** Only items with real routes are listed; Messages is intentionally absent. */
export const clientNavGroups: readonly ClientNavGroup[] = [
  {
    key: 'overview',
    labelKey: 'client:groups.overview',
    items: [
      {
        key: 'dashboard',
        labelKey: 'client:items.dashboard',
        shortLabelKey: 'client:shortItems.dashboard',
        titleKey: 'client:titles.dashboard',
        icon: LayoutDashboard,
        to: paths.root,
        matchPaths: [paths.root],
        primary: true,
      },
    ],
  },
  {
    key: 'fitness',
    labelKey: 'client:groups.fitness',
    items: [
      {
        key: 'assessment',
        labelKey: 'client:items.assessment',
        shortLabelKey: 'client:items.assessment',
        titleKey: 'client:titles.assessment',
        icon: ClipboardList,
        to: paths.assessment,
        matchPaths: [paths.assessment],
      },
      {
        key: 'workout',
        labelKey: 'client:items.workout',
        shortLabelKey: 'client:shortItems.workout',
        titleKey: 'client:titles.workout',
        icon: Dumbbell,
        to: paths.workout,
        matchPaths: [paths.workout],
        primary: true,
      },
      {
        key: 'nutrition',
        labelKey: 'client:items.nutrition',
        shortLabelKey: 'client:shortItems.nutrition',
        titleKey: 'client:titles.nutrition',
        icon: Salad,
        to: paths.nutrition,
        matchPaths: [paths.nutrition],
        primary: true,
      },
      {
        key: 'water',
        labelKey: 'client:items.water',
        shortLabelKey: 'client:items.water',
        titleKey: 'client:titles.water',
        icon: Droplets,
        to: paths.water,
        matchPaths: [paths.water],
      },
    ],
  },
  {
    key: 'progress',
    labelKey: 'client:groups.progress',
    items: [
      {
        key: 'progress',
        labelKey: 'client:items.progress',
        shortLabelKey: 'client:shortItems.progress',
        titleKey: 'client:titles.progress',
        icon: TrendingUp,
        to: paths.progress,
        matchPaths: [paths.progress],
        primary: true,
      },
      {
        key: 'workoutHistory',
        labelKey: 'client:items.workoutHistory',
        shortLabelKey: 'client:items.workoutHistory',
        titleKey: 'client:titles.workoutHistory',
        icon: Clock3,
        to: paths.workoutHistory,
        matchPaths: [paths.workoutHistory],
      },
      {
        key: 'checkIn',
        labelKey: 'client:items.checkIn',
        shortLabelKey: 'client:items.checkIn',
        titleKey: 'client:titles.checkIn',
        icon: CalendarCheck2,
        to: paths.checkIns,
        matchPaths: [paths.checkIns],
      },
    ],
  },
  {
    key: 'account',
    labelKey: 'client:groups.account',
    items: [
      {
        key: 'subscription',
        labelKey: 'client:items.subscription',
        shortLabelKey: 'client:items.subscription',
        titleKey: 'client:titles.subscription',
        icon: CreditCard,
        to: paths.subscription,
        matchPaths: [paths.subscription],
      },
      {
        key: 'profile',
        labelKey: 'client:items.profile',
        shortLabelKey: 'client:items.profile',
        titleKey: 'client:titles.profile',
        icon: UserRound,
        to: paths.profile,
        matchPaths: [paths.profile],
      },
    ],
  },
]

export const clientNavItems: readonly ClientNavItem[] = clientNavGroups.flatMap(
  (group) => group.items,
)

export const clientBottomItems: readonly ClientNavItem[] = clientNavItems.filter(
  (item) => item.primary,
)

const routeDescriptors: readonly ClientRouteDescriptor[] = clientNavGroups.flatMap((group) =>
  group.items.map((item) => ({
    pattern: item.matchPaths[0] ?? item.to,
    titleKey: item.titleKey,
    groupLabelKey: group.labelKey,
  })),
)

const matches = (pattern: string, pathname: string): boolean =>
  matchPath({ path: pattern, end: true }, pathname) !== null

/** Route-aware active check; no string-prefix comparisons. */
export function isClientNavItemActive(item: ClientNavItem, pathname: string): boolean {
  return item.matchPaths.some((pattern) => matches(pattern, pathname))
}

/** Resolves the translated topbar context for the current client route. */
export function resolveClientRoute(pathname: string): ClientRouteDescriptor {
  return (
    routeDescriptors.find((descriptor) => matches(descriptor.pattern, pathname)) ?? {
      pattern: paths.root,
      titleKey: 'client:titles.dashboard',
      groupLabelKey: 'client:groups.overview',
    }
  )
}
