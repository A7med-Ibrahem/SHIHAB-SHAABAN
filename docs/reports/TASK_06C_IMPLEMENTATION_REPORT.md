# Task 06C — Client Portal Shell & Navigation: Implementation Report

Status: **COMPLETE**
Date: 2026-11-26
Scope: Client portal shell and navigation only. No client feature content or business functionality.

## 1. Implementation summary

The placeholder `ClientLayout` was replaced with a mobile-first client application shell:

- A sticky client topbar with a route-derived page title and section label, the existing `LanguageSwitcher`, and a neutral identity profile dropdown.
- A desktop-only 256px client sidebar with four grouped sections and ten route-backed links.
- A fixed bottom navigation bar below `lg` with four primary destinations (Home, Workout, Nutrition, Progress) plus a **More** trigger.
- A `Dialog`-based More menu containing all ten available client links, grouped by section, with the language switcher.
- A `Dropdown` profile menu with only real existing routes: Profile and My Subscription.
- Route-aware active matching and page-title resolution built from `routePaths.client` using React Router's `matchPath` with `end: true`.
- A focused `client` i18n namespace with complete English and Arabic copy.

No route configuration, auth, guard, design token, Task 05 primitive, public shell, coach shell, or business logic was changed.

## 2. Pre-implementation audit findings

The mandatory Phase 1 audit was completed before any source edit and is recorded in `docs/reports/TASK_06C_PRE_IMPLEMENTATION_AUDIT.md`. Key findings:

- `ClientLayout.tsx` was a placeholder with only an absolutely positioned `LanguageSwitcher` and `main#main-content`.
- Ten client routes already existed as `RoutePlaceholder`s under `ProtectedRoute allowedRoles={['client']}`; `routePaths.client` centralizes every path.
- **Messages has no route** in `routePaths.client` or `clientRoutes`; it was omitted from active navigation rather than given a fake link or placeholder route.
- Task 05 provides all required primitives (`Button`, `Dialog`, `Dropdown`, `Avatar`, `Tooltip`); none were reimplemented.
- A single i18next instance and `LanguageSwitcher` already handle language, `dir`, fonts, and persistence.
- Tokens flow from `brand.ts` through CSS variables to Tailwind utilities; no new color, CSS variable, or Tailwind config was needed.
- `ProtectedRoute` is deny-by-default because authentication is out of scope; browser QA used runtime-only overrides (see §15).
- No architectural blocker required user clarification.

## 3. Navigation design decision and reasoning

Decision:

- **Mobile and tablet (<1024px):** fixed bottom navigation with four primary destinations and a **More** button. More opens the existing `Dialog` containing all ten available client links in four groups plus the language switcher.
- **Desktop (≥1024px):** a dedicated client sidebar with the same grouped links and a neutral client identity area. The bottom bar is hidden. No collapse control was added.

Reasoning:

- The planned navigation has eleven items; fitting all into a bottom bar would create crowded, inaccessible touch targets. A four-plus-More pattern keeps the most frequent fitness actions one tap away while preserving access to every real route.
- The client portal is a mobile-first app for clients, not an admin console. It deliberately does not copy the coach dashboard's collapsible sidebar, notification area, or dense chrome.
- Reusing one route-derived navigation source for the sidebar, bottom bar, and More dialog avoids duplicated route strings and keeps active state consistent.
- Exact `matchPath(..., end: true)` matching prevents `/client/workout/history` from incorrectly activating `/client/workout`. QA verified they activate independently.
- Messages was omitted because no route exists; no fake destination was introduced.

## 4. Files created

| File | Purpose |
| --- | --- |
| `src/layouts/client/clientNavigation.ts` | Route-derived groups, bottom destinations, exact active matching, and page-title/section lookup. |
| `src/layouts/client/hooks/useClientNavigation.ts` | UI-only More dialog state. |
| `src/layouts/client/components/ClientNavigation.tsx` | Shared grouped links for sidebar and More dialog. |
| `src/layouts/client/components/ClientSidebar.tsx` | Desktop-only navigation and neutral client identity. |
| `src/layouts/client/components/ClientTopbar.tsx` | Dynamic title/section, language switcher, profile menu. |
| `src/layouts/client/components/ClientProfileMenu.tsx` | `Avatar` + `Dropdown` with real Profile/Subscription routes. |
| `src/layouts/client/components/ClientBottomNavigation.tsx` | Fixed primary destinations plus More trigger. |
| `src/layouts/client/components/MobileClientNavigation.tsx` | Dialog-based More menu with all links and language switcher. |
| `docs/reports/TASK_06C_PRE_IMPLEMENTATION_AUDIT.md` | Mandatory pre-implementation audit. |
| `docs/reports/TASK_06C_IMPLEMENTATION_REPORT.md` | This report. |

## 5. Files modified

| File | Change |
| --- | --- |
| `src/layouts/client/ClientLayout.tsx` | Mounted skip link, topbar, `main#main-content` with `Outlet`, bottom nav, and More dialog; added mobile bottom padding. |
| `src/i18n/namespaces.ts` | Registered the `client` namespace. |
| `src/i18n/locales/en.ts` | Added all English `client` strings. |
| `src/i18n/locales/ar.ts` | Added all Arabic `client` strings. |

Explicitly unchanged: `AppRoutes.tsx`, `clientRoutes.tsx`, `routePaths.ts`, `ProtectedRoute`, auth files, `PublicLayout`, Task 06A components, `CoachLayout`, Task 06B components, Task 05 primitives, design tokens, `package.json`.

## 6. Architecture decisions

- The suggested folder structure was followed with one small addition: `clientNavigation.ts` sits beside `ClientLayout.tsx` so all shell components share a single route-derived source.
- Page titles are resolved at runtime from the same navigation data. There was no existing route-metadata structure to extend; this is a translation lookup, not a duplicate route config.
- Nav data uses `routePaths.client` exclusively. No route string is hardcoded in navigation components.
- No collapse control was added to the client sidebar; the client shell stays intentionally simpler than the coach shell.
- `AuthContext` was not modified. Browser QA bypassed the guard only at runtime, never in source.
- The topbar renders an `h1`; the existing `RoutePlaceholder` heading was deliberately left untouched.
- No client name, photo, email, plan, or logout is invented. The identity area uses the translated neutral label "Client account" / "حساب العميل" with `Avatar` initials.

## 7. Desktop behavior

Verified at 1024×768 and 1440×900:

- Sidebar visible and sticky at 256px, with `border-e` surface separation and internal scrolling if needed.
- Four labelled nav landmarks: Overview, Fitness, Progress, Account.
- Ten links; correct single active item on every route.
- Bottom navigation hidden (`display: none`), so main content returns to standard bottom padding.
- Topbar remains sticky with title, section, language switcher, and profile trigger.
- `/client/workout/history` activates **Workout History**, not Workout.
- No horizontal overflow: `scrollWidth === clientWidth` at both widths.

## 8. Mobile behavior

Verified at 360×800 and 390×844:

- Fixed five-cell bottom bar, 78px-wide cells at 390px and 72px at 360px, each 53px tall; no overflow.
- Primary links: Home, Workout, Nutrition, Progress. More opens the secondary menu.
- Short translated bottom labels were used to avoid crowding: `Home / Workout / Nutrition / Progress / More` and `الرئيسية / تمارين / تغذية / تقدم / المزيد`.
- More dialog contained 10 links, 4 nav groups, and the language switcher; `body.style.overflow = hidden`, `#root` had `inert`, and focus moved into the dialog.
- Backdrop click and Escape both closed the dialog; Escape restored focus to the More trigger (`aria-haspopup="dialog"`).
- Clicking `/client/check-ins` inside the dialog closed it and updated the route/title.
- Clicking the bottom Progress link navigated to `/client/progress` and updated the title/section.
- Main content has `pb-28` so the fixed bar cannot cover placeholder content.
- Profile dropdown opened with 2 real menuitems; Escape returned focus to the trigger; Profile and My Subscription both navigated correctly.

## 9. Tablet behavior

Verified at 768×1024:

- Bottom navigation remains visible because the breakpoint to the sidebar is `lg` (1024px).
- Topbar controls remain inside the viewport; no clipping or horizontal scrolling.
- More dialog remains available with all ten links and language switching.
- `scrollWidth === clientWidth` (768 == 768).

## 10. Localization and RTL/LTR results

- New `client` namespace registered in `namespaces.ts` and fully present in both locale files.
- Covers groups, full nav labels, short bottom labels, all ten page titles, section label, skip link, bottom nav label, More menu title/description, profile label, and neutral client identity.
- English QA: `dir="ltr"`, `lang="en"`, Montserrat stack, English titles/labels/sections.
- Arabic QA: `dir="rtl"`, `lang="ar"`, Cairo stack, Arabic titles/labels/sections.
- Language persistence verified: switching to AR stored `localStorage['shihab-language'] === 'ar'`, survived a full reload, and switching back to EN restored LTR. Confirmed in both dev and preview.
- Arabic bottom bar at 360px reversed order correctly (More at inline start, Home at inline end) with no overflow.
- Direction-sensitive styling uses `border-e`, `text-start`, logical alignment, and `rtl:-scale-x-100` for the profile chevron; no hardcoded left/right layout.

## 11. Accessibility implementation

- Semantic `header`, `aside`, `nav`, and `main` landmarks; skip link to existing `#main-content`.
- Every nav link and control has a translated accessible label; decorative icons are `aria-hidden`.
- `NavLink` supplies `aria-current="page"`; verified correct single active item across all ten routes.
- Bottom More trigger exposes `aria-haspopup="dialog"`, `aria-expanded`, and `aria-controls="client-more-navigation"`.
- The More menu uses the existing `Dialog` with focus trap, focus restore, Escape, backdrop close, scroll lock, and background inerting.
- The profile menu uses the existing `Dropdown` with `aria-haspopup`, `aria-expanded`, roving focus, arrow/Home/End keys, Escape, and outside-pointer close.
- Global `:focus-visible`, token contrast, and `motion-reduce:transition-none` are preserved.

## 12. TypeScript check results

Final `npm run typecheck` → **PASSED** (`tsc -b`, no diagnostics).

No source fixes were needed after implementation; the first typecheck run passed.

## 13. ESLint results

`npm run lint` → **PASSED** (`eslint .`, no errors or warnings).

## 14. Production build results

`npm run build` → **PASSED**.

```
dist/index.html                   0.71 kB │ gzip:   0.38 kB
dist/assets/index-D0h4AXGf.css   31.77 kB │ gzip:   6.27 kB
dist/assets/index-CZ9gT2AM.js   404.86 kB │ gzip: 123.35 kB
✓ built in 2.52s
```

No new dependencies were added.

## 15. Browser QA results

Browser QA was performed with headless Chrome over the Chrome DevTools Protocol in both the dev server (`http://127.0.0.1:5173`) and a fresh production preview (`http://127.0.0.1:4173`).

### Guard handling (QA only)

Because `ProtectedRoute` is deny-by-default, QA used runtime-only overrides:

- Dev: imported `/src/features/auth/AuthContext.ts` in the browser and set the context value to an authenticated client for the session.
- Preview: intercepted the JS response with CDP Fetch and replaced only the built default `status:\`unauthenticated\`,user:null` with a client state in memory before `fulfillRequest`.

Neither technique changed source files, added a provider, persisted auth, or shipped fake authentication. The preview bundle was patched twice (two page loads) and no build output was rewritten.

### Dev QA evidence

- `/client` rendered topbar, bottom nav, main, and placeholder with the correct Home active state.
- All ten existing client routes were navigated client-side. Verified titles/sections/active items:
  - `/client` → `My Dashboard` / Overview / My Dashboard.
  - `/client/assessment` → `My Assessment` / Fitness / My Assessment.
  - `/client/workout` → `My Workout` / Fitness / My Workout.
  - `/client/workout/history` → `Workout History` / Progress / Workout History.
  - `/client/nutrition` → `My Nutrition` / Fitness / My Nutrition.
  - `/client/water` → `Water Tracker` / Fitness / Water Tracker.
  - `/client/progress` → `My Progress` / Progress / My Progress.
  - `/client/check-ins` → `Weekly Check-in` / Progress / Weekly Check-in.
  - `/client/subscription` → `My Subscription` / Account / My Subscription.
  - `/client/profile` → `Profile` / Account / Profile.
- Bottom bar had 4 links + More at all mobile/tablet widths; sidebar appeared only at 1024/1440.
- More dialog: 10 links, 4 groups, language switcher, scroll lock, inert background, focus inside; backdrop close and Escape both worked; Escape restored focus to the More trigger.
- Profile menu: `ClientClient accountProfileMy Subscription`, 2 menuitems; both navigated correctly; Escape restored focus.
- Arabic RTL, persistence after reload, English restoration, and Arabic More dialog all verified.
- Runtime exceptions/console errors: `[]` (favicon 404 ignored as pre-existing noise).

### Production preview evidence

- Patch count: 2; `/client` rendered the full shell with correct title, section, bottom active state, and placeholder.
- All five target viewports rendered without horizontal overflow; sidebar appeared only at 1024/1440, bottom bar at 360/390/768.
- All ten routes produced the expected titles and active states. Bottom-bar active states were also verified: Home on `/client`, Workout on `/client/workout`, Nutrition on `/client/nutrition`, Progress on `/client/progress`, and none on secondary routes such as `/client/workout/history`.
- More dialog opened with 10 links, 4 groups, language switcher, scroll lock, inert background, and focus inside; no overflow.
- Profile menu contained exactly 2 menuitems and closed on Escape.
- Arabic RTL persisted after reload; Arabic 360px bottom items occupied 72px cells from x=0 to 360 with no overflow; English restoration confirmed.
- A programmatic-click focus check initially reported no focused control after dialog Escape; a second run using a real pointer click confirmed focus moves into the dialog on open and returns to the More trigger on Escape. This was a QA-script artifact, not a source defect.
- Runtime exceptions/console errors: `[]`.

## 16. Screenshots or evidence where available

No screenshot files were captured. Evidence consists of CDP QA output summarized in §15, including exact route titles, sections, active nav labels, sidebar/bottom-bar geometry, dialog state, dropdown contents, locale persistence values, and empty `problems` arrays.

## 17. Known limitations

- Real users are still redirected to `/login` by the existing deny-by-default guard because authentication is out of scope; the shell was verified via runtime-only QA overrides.
- Messages is intentionally absent because no route exists.
- Profile and subscription menu entries navigate to existing placeholders; no profile data, subscription data, or logout is implemented.
- Client pages retain their existing `RoutePlaceholder` content; no dashboard widgets, workout/nutrition/water/progress/check-in/subscription/messaging functionality, backend, or APIs were added.
- The topbar and route placeholder both render an `h1`; this was intentional to avoid modifying the shared placeholder component.
- Automated browser QA does not replace a human visual design review.

## 18. Confirmation that no unrelated tasks were started

This implementation is limited to Task 06C. It does not implement client dashboard content, workout/nutrition/assessment/water/progress/check-in/subscription/messaging functionality, backend, APIs, authentication, authorization changes, Task 07, or any future task. The public website, coach dashboard, routes, guards, design tokens, and Task 05 primitives were preserved.
