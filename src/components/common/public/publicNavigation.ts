import { routePaths } from '@/routes/routePaths'

export interface PublicNavItem {
  readonly key: string
  readonly labelKey: string
  readonly to: string
}

const { public: paths } = routePaths

/** Single source for navbar and mobile menu links, built from centralized paths. */
export const publicNavItems: readonly PublicNavItem[] = [
  { key: 'home', labelKey: 'navigation:home', to: paths.home },
  { key: 'about', labelKey: 'navigation:about', to: paths.about },
  { key: 'services', labelKey: 'navigation:services', to: paths.services },
  { key: 'programs', labelKey: 'navigation:programs', to: paths.programs },
  { key: 'transformations', labelKey: 'navigation:transformations', to: paths.transformations },
  { key: 'testimonials', labelKey: 'navigation:testimonials', to: paths.testimonials },
  { key: 'pricing', labelKey: 'navigation:pricing', to: paths.pricing },
  { key: 'contact', labelKey: 'navigation:contact', to: paths.contact },
]

const footerQuickLinkKeys = new Set(['home', 'about', 'services', 'programs', 'pricing', 'contact'])

/** Reduced footer link set; still derived from the same centralized items. */
export const footerQuickLinks: readonly PublicNavItem[] = publicNavItems.filter((item) =>
  footerQuickLinkKeys.has(item.key),
)
