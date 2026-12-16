# Task 06C — Client Portal Shell & Navigation: Pre-Implementation Audit

Status: **COMPLETE — implementation may begin**
Date: 2026-11-26
Scope: Client portal shell and navigation only. No client feature content or business functionality.

This audit was completed by inspecting the repository before any source edit. It follows the same mandatory Phase 1 pattern used for Tasks 06A and 06B.

## 1. Existing client routes

`src/routes/clientRoutes.tsx` already registers ten client routes as translated `RoutePlaceholder`s under `ClientLayout`:

| Key | Path | Placeholder title |
| --- | --- | --- |
| `overview` | `/client` (index) | `navigation:dashboard` |
| `assessment` | `/client/assessment` | `navigation:assessment` |
| `workout` | `/client/workout` | `navigation:myWorkout` |
| `workout-history` | `/client/workout/history` | `navigation:workoutHistory` |
| `nutrition` | `/client/nutrition` | `navigation:myNutrition` |
| `water` | `/client/water` | `navigation:water` |
| `progress` | `/client/progress` | `navigation:progress` |
| `check-ins` | `/client/check-ins` | `navigation:checkIns` |
| `subscription` | `/client/subscription` | `navigation:subscription` |
| `profile` | `/client/profile` | `navigation:profile` |

`src/routes/routePaths.ts` centralizes all of them under `routePaths.client` (`root`, `assessment`, `workout`, `workoutHistory`, `nutrition`, `water`, `progress`, `checkIns`, `subscription`, `profile`).

Planned item **Messages has no route** in `routePaths.client` or `clientRoutes`. It will be documented and omitted from active navigation. No fake link, placeholder route, or fake messaging UI will be created.

`src/routes/AppRoutes.tsx` wraps `/client` in `<ProtectedRoute allowedRoles={['client']}>` with `<ClientLayout />` and `{clientRoutes}`. The single `<Routes>` tree, single `BrowserRouter` in `AppProviders`, and the shared `RouteErrorPage` must remain unchanged.

## 2. Existing client layout

`src/layouts/client/ClientLayout.tsx` is still the pre-06A/06B placeholder: a full-height flex column, an absolutely positioned `LanguageSwitcher` at `top-4 end-4`, and `main#main-content` with `<Outlet />`. There is no client navigation, topbar, identity area, skip link, or responsive chrome.

It must be replaced only as needed with a mobile-first shell around the existing `Outlet`. `main#main-content` must be preserved for the skip link and landmark consistency.

## 3. Existing reusable components

Task 05 exports the needed primitives from `@/components/ui`: `Avatar`, `Badge`, `Button`, `Card`, `Checkbox`, `Dialog`, `Dropdown` (compound), `EmptyState`, `Input`, `Select`, `Skeleton`, `Spinner`, `Switch`, `Tabs`, `Textarea`, `Toast`, `Tooltip`.

Relevant reuse decisions:

- `Button` — native button with token styling, `variant`/`size`, icons, focus states, and reduced-motion support. Use for the More trigger and avatar trigger.
- `Dialog` — portalled modal with `role="dialog"`, `aria-modal`, labelled title/description, focus trap, focus restore, Escape, backdrop close, body scroll lock, and `#root` inerting. Use for the mobile/tablet More drawer; no second modal system.
- `Dropdown` / `DropdownTrigger` / `DropdownMenu` / `DropdownItem` / `DropdownSeparator` — accessible menu with `aria-haspopup`, `aria-expanded`, roving focus, arrow/Home/End keys, Escape, and outside-pointer close. Use for the profile menu.
- `Avatar` — derives fallback initials from a supplied name; no photos are bundled. Use a neutral translated client identity (no invented client name or profile data).
- `Tooltip` — available if needed; the client sidebar will keep visible labels, so it is not required.
- `LanguageSwitcher` (`src/components/common/LanguageSwitcher.tsx`) — existing AR/EN toggle with `aria-pressed`, direction-aware arrow keys, single i18next instance, and `setAppLocale()` persistence. Reuse in the topbar and inside the More dialog.
- `RoutePlaceholder` — preserved for every client page; Task 06C supplies chrome only.

No Task 05 primitive will be modified or reimplemented.

## 4. Existing navigation conventions

Established in Tasks 06A and 06B:

- Route links are derived from `routePaths` only; route strings are never duplicated in navigation data.
- Activity is computed with React Router's `matchPath({ end: true })` rather than string-prefix checks. Child routes explicitly list their parent in `matchPaths`.
- A focused i18n namespace per area (`public`, `coach`) supplies shell copy while shared `navigation:*` keys can still be reused.
- `NavLink` provides `aria-current="page"`; topbar titles are resolved at runtime from the same route-derived data.
- `Dialog` handles mobile drawers; `Dropdown` handles profile/menu controls.
- Logical CSS properties (`border-e`, `start-*`, `end-*`, `ms-*`, `text-start`) are used for RTL/LTR safety.

The coach implementation (`src/layouts/coach/`) was inspected as a precedent, including `coachNavigation.ts`, `CoachNavigation.tsx`, `CoachTopbar.tsx`, `CoachProfileMenu.tsx`, `MobileCoachNavigation.tsx`, `useCoachSidebar.ts`, and the 06B audit/report. It must not be copied wholesale: the client portal is mobile-first and has a different audience and usage pattern.

Proposed client grouping from the task:

- Overview: My Dashboard.
- Fitness: My Assessment, My Workout, My Nutrition, Water Tracker.
- Progress: My Progress, Workout History, Weekly Check-in.
- Account: My Subscription, Profile. (Messages omitted — no route.)

## 5. Existing localization architecture

- Single i18next instance in `src/i18n/index.ts` (`i18next.createInstance()` + `initReactI18next`).
- Namespaces currently registered: `translation`, `common`, `navigation`, `language`, `brand`, `ui`, `public`, `coach`. There is no `client` namespace yet.
- `src/i18n/locales/en.ts` / `ar.ts` are `as const` and already include all needed base `navigation:*` client keys plus `brand:name` (SHIHAB SHAABAN).
- `LanguageSwitcher` calls `setAppLocale()`, which changes language and persists it to `localStorage['shihab-language']`. `useDocumentLanguage()` in `AppProviders` syncs `<html lang/dir>` and the Montserrat/Cairo font stack.
- A dedicated `client` namespace is justified because the planned client wording differs from existing coach/public keys (“My Dashboard”, “My Assessment”, “Water Tracker”, section names, bottom-nav and More-menu controls, neutral client identity). It will be registered in `namespaces.ts` and added completely to both locale files. No second i18next instance or persistence system.

## 6. Existing responsive behavior

- `src/styles/index.css` defines the Tailwind 4 token bridge, dark `color-scheme`, `text-align: start`, global `:focus-visible`, disabled styling, and selection colors. No `tailwind.config.js` exists.
- Existing shells use `min-w-0 flex-1` on content columns, responsive padding (`px-4 sm:px-6 lg:px-8`), sticky headers, and `Dialog` drawers below `lg`.
- Verified 06B QA covered 360, 390, 768, 1024, and 1440 px with no horizontal overflow. The same viewports will be used for 06C.
- Client-specific decision: bottom navigation from mobile through tablet (<`lg`), permanent lightweight sidebar from `lg` upward, and extra bottom padding on main content so the fixed bottom bar never covers placeholder content.

## 7. Missing functionality relevant to this task

- No `client` shell chrome exists yet.
- No `client` i18n namespace exists yet.
- No client navigation data or route-title resolver exists yet.
- No `/client/messages` route exists; Messages cannot be an active link.
- `AuthContext` is temporary deny-by-default (`unauthenticated`, `user: null`), so browser navigation to `/client/*` redirects to `/login`. This is expected and out of scope.

## 8. Proposed implementation structure

```
src/layouts/client/
├── ClientLayout.tsx                    # shell: skip link, topbar, main/Outlet, bottom nav, More dialog
├── clientNavigation.ts                 # route-derived groups, bottom items, active matching, title lookup
├── components/
│   ├── ClientNavigation.tsx            # grouped links for sidebar + More dialog
│   ├── ClientSidebar.tsx               # desktop-only lightweight navigation + client identity
│   ├── ClientTopbar.tsx                # title/section, language switcher, profile dropdown
│   ├── ClientProfileMenu.tsx           # Avatar + Dropdown with real profile/subscription routes
│   ├── MobileClientNavigation.tsx      # Dialog drawer with all links + language switcher
│   └── ClientBottomNavigation.tsx      # fixed primary destinations + More trigger
└── hooks/
    └── useClientNavigation.ts          # UI-only More dialog open/close state
```

Files expected to change:

- `src/layouts/client/ClientLayout.tsx` — mount the shell around the existing `Outlet`.
- `src/i18n/namespaces.ts` — register `client`.
- `src/i18n/locales/en.ts`, `src/i18n/locales/ar.ts` — add complete `client` copy.
- `docs/reports/TASK_06C_IMPLEMENTATION_REPORT.md` — final report.

Navigation decision (to be implemented and reasoned about in the final report):

- **Mobile and tablet (<1024px):** fixed bottom navigation with a small set of primary destinations (Dashboard, Workout, Nutrition, Progress) plus a **More** button. More opens the existing `Dialog` containing all ten available links, grouped by section, with the `LanguageSwitcher`. This avoids crowding eleven items into a bottom bar and keeps secondary destinations reachable.
- **Desktop (≥1024px):** dedicated client sidebar with the same grouped links and a neutral client identity area; bottom navigation is hidden. No collapse control — the client shell stays intentionally simpler than the coach dashboard.
- Active state uses `matchPath` with `end: true` and explicit `matchPaths` for exact routes. `/client/workout/history` is an independent route, so it will not keep Workout active unless deliberately listed; the planned navigation treats it as its own item.

## 9. Architectural constraints or blockers

1. **Guard blocks all client URLs.** Resolution: do not modify auth or `ProtectedRoute`. Use the runtime-only QA technique documented in 06B (dev: mutate `AuthContext._currentValue`; preview: patch the built bundle response in memory) and report it transparently.
2. **Missing Messages route.** Resolution: omit from navigation, document in both reports, create no route or fake link.
3. **No route metadata structure to extend.** Resolution: derive titles from centralized navigation data with `matchPath`, as in 06B; this is a translation lookup, not duplicate routing.
4. **Topbar and placeholder both render headings.** As in 06B, the topbar will render an `h1` while `RoutePlaceholder` remains untouched; this preserves route placeholders and is acceptable.
5. **Fixed bottom bar coverage.** Resolution: add `pb-*` to `main` at mobile widths so content is never obscured.
6. **No invented client data.** Resolution: neutral translated identity label ("Client" / "العميل") with `Avatar` initials; no name, email, photo, plan, or logout action.
7. **No architectural blocker requires user clarification.** Implementation may proceed.
