# Task 06B — Coach Dashboard Shell & Navigation: Pre-Implementation Audit

Status: **COMPLETE — implementation may begin**
Date: 2026-11-24
Scope: Coach application shell and navigation only. No dashboard content or business functionality.

## 1. Existing architecture

### Routing and layouts

`src/routes/AppRoutes.tsx` renders a single `<Routes>` tree under one `<Route errorElement={<RouteErrorPage />}>`. Relevant branches:

- `<Route element={<PublicLayout />}>{publicRoutes}</Route>` — public shell from Task 06A.
- `/login` — outside all layouts, wrapped in `GuestRoute`.
- `/coach` — wrapped in `ProtectedRoute allowedRoles={['coach']}` with `<CoachLayout />` as the layout element and `{coachRoutes}` as children.
- `/client` — same pattern with `ClientLayout` (out of scope).
- `/dev/components` — dev-only sibling behind `import.meta.env.DEV`; must stay outside the coach shell.
- `*` — `NotFoundPage`, outside `PublicLayout`.

`src/layouts/coach/CoachLayout.tsx` is currently a placeholder identical in shape to the pre-06A public layout: a full-height flex column, an absolutely positioned `LanguageSwitcher` at the inline-end top, and `main#main-content` with `<Outlet />`. No sidebar, topbar, or dashboard chrome exists.

`src/routes/coachRoutes.tsx` already registers every coach route as a translated `RoutePlaceholder`:

- `index` → `navigation:dashboard`
- `/coach/clients`, `/coach/clients/:clientId`
- `/coach/applications`, `/coach/calendar`
- `/coach/workouts`, `/coach/workouts/builder`
- `/coach/nutrition`, `/coach/nutrition/builder`
- `/coach/assessments`, `/coach/progress`
- `/coach/subscriptions`, `/coach/payments`, `/coach/analytics`, `/coach/settings`

`src/routes/routePaths.ts` centralizes all of these under `routePaths.coach` and exports `toCoachClientProfile(clientId)` for the dynamic detail route. No route or route-path changes are needed.

### Authentication constraint

`ProtectedRoute` reads `useAuth()`. The only `AuthContext` value is a temporary deny-by-default object: `{ status: 'unauthenticated', user: null }`. There is no session, token, storage, or login implementation; `/login` is itself a placeholder. Consequently every `/coach/*` URL currently redirects to `/login` in a real browser.

This is a guard/backend concern, not a shell concern. It must **not** be changed in Task 06B (no fake authentication, no auth modifications). See §8 for the QA approach.

## 2. Existing components that can be reused

Task 05 exports 17 primitives from `@/components/ui`: `Avatar`, `Badge`, `Button`, `Card`, `Checkbox`, `Dialog`, `Dropdown` (compound), `EmptyState`, `Input`, `Select`, `Skeleton`, `Spinner`, `Switch`, `Tabs`, `Textarea`, `ToastProvider`/`useToast`, `Tooltip`.

Relevant findings:

- `Button` — native `<button>` with `variant`/`size`, token styling, `type="button"` default, `leadingIcon`/`trailingIcon`, focus and reduced-motion support. Suitable for collapse toggle, mobile trigger, notifications trigger, and profile trigger.
- `Dialog` — portalled modal with `role="dialog"`, `aria-modal`, generated title/description IDs, Escape, backdrop close, focus trap, focus restore, `body.style.overflow` lock, and `inert`/`aria-hidden` on `#root`. Suitable for the mobile navigation drawer; no second modal system is needed.
- `Dropdown` — compound `Dropdown`, `DropdownTrigger`, `DropdownMenu`, `DropdownItem`, `DropdownSeparator`. Trigger exposes `aria-haspopup="menu"`/`aria-expanded`; menu has roving focus, arrow/Home/End keys, Escape, outside pointer close, and logical `start`/`end` alignment. Suitable for notifications and profile.
- `Avatar` — fallback initials derived from a supplied `name`; no bundled coach photos. Suitable for the coach identity area and profile trigger using `brand.name`.
- `Badge` — status presentation only; not needed for the shell.
- `Tooltip` — hover/focus tooltip that clones a single focusable child and adds `aria-describedby`. Its panel is centred with physical `left-1/2 -translate-x-1/2`; for collapsed icon-only sidebar items the wrapper will override that to logical inline-end placement so Arabic RTL cannot clip or overflow.
- `EmptyState` — generic empty collection state; too large for a dropdown, so the notifications dropdown will use a compact translated `role="status"` message instead of nesting a full empty-state card.
- `LanguageSwitcher` (`src/components/common/LanguageSwitcher.tsx`) — complete AR/EN toggle with `aria-pressed`, direction-aware arrow keys, the single i18next instance, and `setAppLocale()` persistence. Must be reused in the topbar and mobile drawer; no second switcher.
- `RoutePlaceholder` — preserved unchanged for all coach pages; Task 06B supplies the surrounding chrome only.
- `RouteErrorPage` — generic translated error UI; remains the route-level `errorElement`.

No Task 05 primitive will be reimplemented or modified.

## 3. Existing route structure

Confirmed route-derived requirements:

| Requirement | Source |
| --- | --- |
| Dashboard exact match only | `routePaths.coach.root` |
| Client details keeps All Clients active | `routePaths.coach.clientProfile` |
| Workout builder keeps Workout Library active | `routePaths.coach.workoutBuilder` |
| Nutrition builder keeps Nutrition active | `routePaths.coach.nutritionBuilder` |
| No routes for Notifications, Check-ins, Services & Packages | absent from `routePaths.coach` |

Active-state logic will use React Router's `matchPath` with `end: true` against each item's `matchPaths` array. Simple `pathname.startsWith()` comparisons would incorrectly mark Dashboard active for every route and will not be used.

Navigation items without a route will be **omitted** rather than rendered as fake links or new routes. This is explicitly permitted by the task. The topbar still provides a UI-only notifications entry point; no notification data or backend is invented.

## 4. Existing translation architecture

- Single i18next instance in `src/i18n/index.ts` created with `i18next.createInstance()` + `initReactI18next`; `initialLocale` is read once from storage and `setAppLocale()` changes/persists locale.
- Namespaces (`src/i18n/namespaces.ts`): `translation`, `common`, `navigation`, `language`, `brand`, `ui`, `public` (added in Task 06A).
- Locale files `src/i18n/locales/en.ts` / `ar.ts` are `as const` and already contain all public nav, coach nav (`navigation:dashboard|clients|clientProfile|applications|calendar|workouts|workoutBuilder|nutrition|nutritionBuilder|assessments|progress|subscriptions|payments|analytics|settings`), brand, and language strings.
- `useDocumentLanguage()` in `AppProviders` synchronises `<html lang>` / `dir` and the active Montserrat/Cairo font stack.

Decision: add a focused `coach` namespace (registered in `namespaces.ts`, present in both locale files) for shell-only copy: group headings, the exact nav labels requested for this task (e.g. “All Clients”, “Analytics & Reports”, “Progress Tracking”), page titles for non-nav routes such as `clientDetails`, sidebar/topbar/drawer controls, notifications empty state, profile menu labels, and accessibility labels. Existing `navigation:*`, `brand:*`, and `language:*` keys will still be reused wherever their wording already matches. No second i18next instance or persistence system.

There is no existing route-metadata structure to extend: `placeholderRoute()` accepts only `key`, `path`, and `titleKey` and does not export metadata. Page titles will therefore be resolved at runtime from the same centralized coach navigation data plus a small set of extra route descriptors for child routes, using `matchPath`. This is a translation lookup, not a second route configuration.

## 5. Existing design-token utilities

Single source: `src/config/brand.ts` → `applyBrandToDocument()` → `--brand-*` CSS variables → `src/styles/index.css` `@theme inline` → Tailwind 4 utilities. No `tailwind.config.js` exists and none will be added.

Available utilities relevant to the shell:

- Surfaces: `bg-brand-background`, `bg-brand-background-secondary`, `bg-brand-background-elevated`, `bg-brand-surface`, `bg-brand-surface-elevated`, `bg-brand-surface-muted`.
- Accent/text: `text-brand-text`, `text-brand-text-secondary`, `text-brand-text-muted`, `bg-brand-primary`, `hover:bg-brand-primary-hover`.
- Borders: `border-brand-border`, `border-brand-border-subtle`, `border-brand-border-strong`.
- Typography: `text-overline`, `text-caption`, `text-label`, `text-body-small`, `text-h4`, `font-sans`.
- Spacing/radius/shadow: numeric 4px scale, `rounded-md|lg|card|full`, `shadow-subtle|dropdown|focus`.
- Global `:focus-visible` outline and reduced-motion behavior are already defined in CSS; component classes additionally use `motion-reduce:transition-none`.

No raw hex value, new CSS variable, or new token utility will be introduced. Only logical positioning utilities (`border-e`, `start-*`, `end-*`, `text-start`, `ms-*`, `me-*`) will be used for direction-sensitive layout.

## 6. Proposed implementation structure

```
src/layouts/coach/
├── CoachLayout.tsx                 # shell only: sidebar + topbar + main + drawer
├── coachNavigation.ts              # route-derived groups, active matching, page-title lookup
├── components/
│   ├── CoachSidebar.tsx            # desktop sticky/collapsible sidebar
│   ├── CoachTopbar.tsx             # mobile trigger, title, language, notifications, profile
│   ├── CoachNavigation.tsx         # shared nav list for sidebar and drawer
│   ├── CoachProfileMenu.tsx        # Avatar + Dropdown, settings link, no auth actions
│   └── MobileCoachNavigation.tsx   # Dialog drawer with nav + language switcher
└── hooks/
    └── useCoachSidebar.ts          # collapsed + mobileOpen UI state
```

Files expected to change:

- `src/layouts/coach/CoachLayout.tsx` — mount the shell around the existing `Outlet`.
- `src/i18n/namespaces.ts` — register `coach`.
- `src/i18n/locales/en.ts`, `src/i18n/locales/ar.ts` — add complete `coach` copy.
- `docs/reports/TASK_06B_IMPLEMENTATION_REPORT.md` — final report.

Explicitly unchanged: `AppRoutes.tsx`, `coachRoutes.tsx`, `routePaths.ts`, `ProtectedRoute`, auth files, `PublicLayout` and Task 06A components, Task 05 primitives, design tokens, dependencies, client layout.

Responsive strategy: permanent sidebar from `lg` (1024px) upward; drawer below `lg`. Sidebar widths 272px expanded / 80px collapsed (within the requested ranges), transitioned with `transition-[width] duration-200 motion-reduce:transition-none`. Main column is `min-w-0 flex-1` so width changes and long pages cannot cause horizontal overflow.

Accessibility strategy: semantic `aside`/`nav`/`header`/`main`, skip link to existing `#main-content`, `NavLink` active state via `aria-current="page"`, labelled icon buttons, `Tooltip` on collapsed icon-only links, existing `Dialog` for the drawer, existing `Dropdown` for notifications/profile, decorative icons `aria-hidden`, and no fake logout.

## 7. Potential conflicts

1. **Guard blocks all coach URLs.** `ProtectedRoute` redirects unauthenticated users to `/login`. Resolution: do not touch auth. For browser QA only, mutate the React context value at runtime in the headless browser (dev server module import) so the existing shell can be inspected; this is not source code, not persisted, and not a fake auth implementation. If that technique is unavailable, browser QA of routed coach pages will be reported as blocked rather than claimed.
2. **No route metadata to reuse.** Resolution: derive titles from centralized navigation data + `matchPath`; add only the necessary translated title keys to the `coach` namespace.
3. **Two possible page headings.** `RoutePlaceholder` already renders an `<h1>` in main. Resolution: the topbar title will be a visually prominent `<h1>`; the placeholder heading remains untouched. Duplicate `h1`s in different landmarks are acceptable and preserve the placeholder requirement.
4. **Tooltip positioning in RTL.** Resolution: keep the Task 05 `Tooltip` primitive but override its centring on the wrapper with logical inline-end positioning for collapsed items; verify no overflow at 360/390 in AR.
5. **Notifications/profile must not imply functionality.** Resolution: dropdown-only UI with a translated empty state and a settings link that uses an existing route; no logout, no fake data, no API calls.
6. **Disabled future items.** Resolution: omit them entirely from clickable navigation (permitted), avoiding invented routes and focusability problems. Their absence will be documented as a known limitation in the final report.

## 8. Decisions needed before implementation

None require user clarification. All architectural choices above stay within Task 06B and follow the existing patterns established in Tasks 04, 05, and 06A. Implementation may proceed.
