# Task 06B — Coach Dashboard Shell & Navigation: Implementation Report

Status: **COMPLETE**
Date: 2026-11-24
Scope: Coach dashboard shell and navigation only. No dashboard content or business functionality.

## 1. Implementation summary

The placeholder `CoachLayout` was replaced with a complete private-area shell:

- A sticky collapsible desktop sidebar (272px expanded / 80px collapsed) with four translated navigation groups, 12 route-backed links, active states, tooltips when collapsed, and a coach identity area using the existing brand name.
- A sticky topbar with a route-derived page title and section label, mobile navigation trigger, existing `LanguageSwitcher`, UI-only notifications dropdown, and coach profile dropdown.
- A `Dialog`-based mobile navigation drawer with all 12 coach links and the language switcher.
- Route-aware active matching and page-title resolution built from `routePaths.coach` using React Router's `matchPath` with `end: true` — no string-prefix heuristics.
- A focused `coach` i18n namespace with complete English and Arabic copy.

No route config, auth, design tokens, Task 05 primitives, public shell, or client area was changed.

## 2. Audit findings

The mandatory Phase 1 audit was completed before any source edit and is recorded in
`docs/reports/TASK_06B_PRE_IMPLEMENTATION_AUDIT.md`. Key findings:

- `CoachLayout.tsx` was a placeholder with only an absolutely positioned `LanguageSwitcher` and `main#main-content`.
- All 15 coach routes already existed as `RoutePlaceholder`s under `ProtectedRoute`; `routePaths.coach` centralizes every path.
- Task 05 provides everything needed: `Button`, `Dialog`, `Dropdown`, `Avatar`, `Tooltip`, and `EmptyState`. No primitive was reimplemented.
- A single i18next instance and `LanguageSwitcher` already handle language, `dir`, fonts, and persistence.
- Tokens flow from `brand.ts` through CSS variables to Tailwind utilities; no new color, CSS variable, or Tailwind config was needed.
- `ProtectedRoute` is deny-by-default because auth is not implemented. This blocks real navigation to `/coach/*`, so browser QA used runtime-only overrides (see §14) without touching source or adding fake auth.
- Items without routes (Notifications sidebar item, Check-ins, Services & Packages) were omitted rather than given fake routes.

## 3. Files created

| File | Purpose |
| --- | --- |
| `src/layouts/coach/coachNavigation.ts` | Route-derived nav groups, exact active matching, and page-title/section lookup. |
| `src/layouts/coach/hooks/useCoachSidebar.ts` | Collapsed-sidebar and mobile-drawer UI state. |
| `src/layouts/coach/components/CoachNavigation.tsx` | Shared nav list for sidebar and drawer; collapsed tooltips. |
| `src/layouts/coach/components/CoachSidebar.tsx` | Sticky collapsible desktop sidebar. |
| `src/layouts/coach/components/CoachTopbar.tsx` | Mobile trigger, dynamic title, language, notifications, profile. |
| `src/layouts/coach/components/CoachProfileMenu.tsx` | `Avatar` + `Dropdown` profile menu with existing Settings route. |
| `src/layouts/coach/components/MobileCoachNavigation.tsx` | `Dialog` mobile navigation drawer. |
| `docs/reports/TASK_06B_PRE_IMPLEMENTATION_AUDIT.md` | Mandatory pre-implementation audit. |
| `docs/reports/TASK_06B_IMPLEMENTATION_REPORT.md` | This report. |

## 4. Files modified

| File | Change |
| --- | --- |
| `src/layouts/coach/CoachLayout.tsx` | Mounted sidebar → (topbar + `main#main-content` `Outlet`) → mobile drawer; added skip link. |
| `src/i18n/namespaces.ts` | Registered the `coach` namespace. |
| `src/i18n/locales/en.ts` | Added all English `coach` strings. |
| `src/i18n/locales/ar.ts` | Added all Arabic `coach` strings. |

Explicitly unchanged: `AppRoutes.tsx`, `coachRoutes.tsx`, `routePaths.ts`, `ProtectedRoute`, auth files, `PublicLayout`, Task 06A components, Task 05 primitives, design tokens, client layout, `package.json`.

## 5. Architecture decisions

- The proposed folder structure was followed, with `coachNavigation.ts` added alongside `CoachLayout.tsx` so sidebar, drawer, and topbar share one route-derived source.
- No route-metadata system existed to extend, so page titles are resolved at runtime from the same navigation data plus three child-route descriptors (`clientProfile`, `workoutBuilder`, `nutritionBuilder`) via `matchPath`. This is a translation lookup, not a second route config.
- Items without real routes were omitted (explicitly permitted), avoiding invented routes, fake links, and focusability problems for disabled controls.
- Notifications remains a UI-only dropdown; the profile menu contains only brand-derived identity text and a link to the existing Settings route. No logout or auth behavior was added.
- The topbar renders a page-title `<h1>`; the existing `RoutePlaceholder` heading was deliberately left untouched, so some coach pages contain two `h1`s in different landmarks.
- `AuthContext` was not modified. Browser QA bypassed the guard only at runtime, never in source.

## 6. Sidebar implementation

- Permanent from `lg` (1024px) upward; hidden below `lg`, where the drawer takes over.
- `sticky top-0 h-screen`, internal `overflow-y-auto` for long navigation, `border-e` surface separation, and `bg-brand-background-elevated`.
- Widths: 272px expanded, 80px collapsed, animated with `transition-[width] duration-200 motion-reduce:transition-none`.
- Wordmark collapses to two initials derived from `brand.name`; coach identity area uses `Avatar` with derived initials plus the translated role label.
- Four groups: Overview, Client management, Coaching tools, Business. Verified 12 links.
- Active links use `NavLink` (`aria-current="page"`) plus a red inline-start border and `brand-primary-subtle` surface. Dashboard uses `end` so it is exact; client/build child routes reuse `matchPath`-backed `matchPaths`.
- Collapsed links keep accessible labels and use the existing `Tooltip`. A wrapper class overrides the primitive's physical centring to logical inline-end placement so RTL cannot clip the tooltip.

## 7. Topbar implementation

- Sticky, `h-16`, token-colored border/background, responsive padding.
- Left: mobile trigger below `lg` with `aria-haspopup="dialog"`, `aria-expanded`, and `aria-controls="coach-mobile-navigation"`.
- Center: translated section eyebrow plus `h1` page title derived from the current route. Verified all 15 route titles, including `Client Details`, `Workout Builder`, and `Nutrition Builder`.
- Right: existing `LanguageSwitcher`, notifications `Dropdown` with a translated `role="status"` empty state, and `CoachProfileMenu`.
- Notifications menu contains no menuitems and no fabricated data; Escape closes it and returns focus to the trigger.
- Profile menu shows brand-derived identity and one Settings menuitem that navigates to `/coach/settings`.

## 8. Responsive behavior

Headless Chrome/CDP QA at 360×800, 390×844, 768×1024, 1024×768, and 1440×900 in English and Arabic:

| Viewport | Sidebar | Mobile trigger | Links available | Horizontal overflow |
| --- | --- | --- | --- | --- |
| 360px | Hidden | Visible | 12 in drawer | No (`360 == 360`) |
| 390px | Hidden | Visible | 12 in drawer | No (`390 == 390`) |
| 768px | Hidden | Visible | 12 in drawer | No (`768 == 768`) |
| 1024px | Visible (272px) | Hidden | 12 in sidebar | No (`1024 == 1024`) |
| 1440px | Visible (272px / 80px) | Hidden | 12 in sidebar | No (`1440 == 1440`) |

At 360px, every topbar control remained inside the viewport (navigation trigger 16–52px, title 60–136px, language buttons 149–229px, notifications 242–278px, profile 286–344px). No clipped controls or footer-like stacking issues were observed in geometry checks.

Verification was automated browser QA (DOM, computed styles, geometry, and interaction events), not a human visual design review.

## 9. Localization and RTL/LTR

- New `coach` namespace registered in `namespaces.ts` and present in both locale files.
- Covers groups, nav labels, page titles, section label, sidebar collapse/expand, drawer controls, notifications empty state, profile menu, coach role, skip link, and accessibility labels.
- English QA: `dir="ltr"`, `lang="en"`, Montserrat stack, English titles/labels.
- Arabic QA: `dir="rtl"`, `lang="ar"`, Cairo stack, Arabic titles/labels, sidebar on the inline-end side, mirrored collapse icon and chevron.
- Language persisted after a full reload (`localStorage['shihab-language'] === 'ar'`), and switching back to EN restored LTR. Verified in both dev and production preview.
- Direction-sensitive styling uses `border-e`, `start-*`, `end-*`, `ms-*`, `text-start`, and `rtl:-scale-x-100`; no hardcoded left/right for layout.

## 10. Accessibility

- Semantic `aside`/`nav`/`header`/`main`, labelled nav landmarks, and skip link to existing `#main-content`.
- All controls are native buttons/links with translated accessible names; icons are `aria-hidden`.
- `NavLink` supplies `aria-current="page"`; verified correct single active item across all 15 routes.
- Collapsed icon-only links expose `aria-label` and `Tooltip` with `aria-describedby`.
- `Dialog` drawer supplies focus trap, focus restore, Escape, backdrop close, `body.style.overflow` lock, and `#root` inerting.
- `Dropdown` supplies `aria-haspopup`/`aria-expanded`, roving menu focus, arrow/Home/End keys, Escape, and outside-pointer close.
- Global `:focus-visible`, token contrast, and `motion-reduce:transition-none` are preserved.

## 11. Typecheck result

Final `npm run typecheck` → **PASSED** (`tsc -b`, no diagnostics).

Two initial diagnostics were fixed during implementation: an unused `CreditCard` import and an optional `collapsed` prop passed to a helper requiring `boolean`.

## 12. ESLint result

`npm run lint` → **PASSED** (`eslint .`, no errors or warnings).

## 13. Build result

`npm run build` → **PASSED**.

```
dist/index.html                   0.71 kB │ gzip:   0.38 kB
dist/assets/index-BkNnE3T1.css   31.26 kB │ gzip:   6.17 kB
dist/assets/index-VAgEGWzp.js   391.26 kB │ gzip: 121.05 kB
✓ built in 1.72s
```

No new dependencies were added.

## 14. Browser QA results

Browser QA was performed with headless Chrome over the Chrome DevTools Protocol in both the dev server (`http://localhost:5173`) and a fresh production preview (`http://127.0.0.1:4173`).

### Guard handling (QA only)

Because `ProtectedRoute` is deny-by-default, QA used runtime-only overrides:

- Dev: imported `/src/features/auth/AuthContext.ts` in the browser and set the context value to an authenticated coach for the session.
- Preview: intercepted the JS response with CDP Fetch and replaced only the built default `status:\`unauthenticated\`,user:null` with a coach state in memory before `fulfillRequest`.

Neither technique changed source files, added a provider, persisted auth, or shipped fake authentication. The preview bundle was patched twice (two page loads) and no build output was rewritten.

### Dev QA evidence

- `/coach` rendered header, sidebar, main, and placeholder with the correct Dashboard active state.
- All 15 existing coach routes were navigated client-side. Verified titles and active items included:
  - `/coach/clients/abc-123` → title `Client Details`, active `All Clients`.
  - `/coach/workouts/builder` → title `Workout Builder`, active `Workout Library`.
  - `/coach/nutrition/builder` → title `Nutrition Builder`, active `Nutrition`.
  - `/coach` → active `Dashboard` only (not inherited by child routes).
- Sidebar collapse/expand: width 272px → 80px → 272px in both languages.
- Collapsed tooltip in EN: `Dashboard` at left 20 / right 123.5 of a 1440px viewport; in AR: at left 1269.5 / right 1365 of 1440px. No overflow in either direction.
- Drawer at 390px: 12 links, language switcher present, `body.overflow = hidden`, `#root` inert, focus inside dialog. Backdrop click closed it and cleared overflow/inert. Escape closed it and restored focus to the trigger (`aria-haspopup="dialog"`). Clicking `/coach/calendar` closed the drawer and updated the title/active state.
- Notifications dropdown: `NotificationsNo notifications yetNotifications will appear here when available.`, 0 menuitems; Escape closed and refocused the trigger.
- Profile dropdown: `SHIHAB SHAABANCoach accountSettings`, 1 menuitem; clicking Settings navigated to `/coach/settings`.
- Arabic persisted after reload; English restoration confirmed.
- Runtime exceptions/console errors: `[]` (favicon 404 ignored as pre-existing noise).

### Production preview evidence

- Patch count: 2; `/coach` rendered the full shell with 12 sidebar links and correct Dashboard title/active state.
- All five target viewports rendered without horizontal overflow; sidebar appeared only at 1024/1440.
- Client-details and workout-builder child routes produced correct titles and parent active states.
- Collapse/expand worked in the built app (272px → 80px → 272px); notifications empty state worked.
- Drawer opened with 12 links, language switcher, scroll lock, and inert background; Escape closed it.
- A programmatic-click focus check initially reported focus on the previously focused Notifications button; using a real pointer click confirmed focus moves into the dialog on open and returns to the mobile trigger on Escape. This was a QA-script artifact, not a source defect.
- Runtime exceptions/console errors: `[]`.

## 15. Screenshots or evidence where available

No screenshot files were captured. The evidence for this report is the CDP QA output summarized in §14, including exact route titles, active nav items, sidebar widths, tooltip bounds, control geometry, drawer state, dropdown contents, and empty `problems` arrays.

## 16. Known limitations

- Real users are still redirected to `/login` by the existing deny-by-default guard because authentication is out of scope; the shell itself was verified via runtime-only QA overrides.
- Future items without routes (sidebar Notifications, Check-ins, Services & Packages) are omitted by design.
- Notifications and profile UI are presentational only; no backend, real profile data, or logout exists.
- Coach pages retain their existing `RoutePlaceholder` content; no dashboard widgets, data tables, charts, or business logic were added.
- The route placeholder and topbar both render an `h1`; this was intentional to avoid modifying the shared placeholder component.
- Automated browser QA does not replace a human visual design review.

## 17. Confirmation that no unrelated tasks were started

This implementation is limited to Task 06B. It does not implement dashboard content, client management, workout/nutrition/assessment/payment/subscription/calendar functionality, backend, APIs, authentication, Task 06C, or any future task. Public layout, routes, design tokens, and Task 05 primitives were preserved.
