# Routes and Pages

Source of truth: `src/routes/routePaths.ts`, `src/routes/AppRoutes.tsx`, `src/routes/publicRoutes.tsx`, `src/routes/coachRoutes.tsx`, `src/routes/clientRoutes.tsx`.

## Route classification

## Public website routes
| URL | Page/component | Main components/layout | Status |
|---|---|---|---|
| `/` | `src/pages/public/HomePage.tsx` | `PublicLayout` + HomeHero/BrandIntroduction/TrainingServices/ProgramsPreview/TransformationsPreview/TestimonialsPreview/WhatsAppConversion | Functional UI composition. Real hero image exists; some sections intentionally empty (no stats, no real transformations/testimonials). Hero "Watch video" button is nonfunctional until `HERO_VIDEO_URL` is configured. |
| `/about` | `src/pages/public/AboutPage.tsx` | PublicLayout + about section components | Functional content page (editorial, no invented credentials/facts) |
| `/services` | `src/pages/public/ServicesPage.tsx` | PublicLayout + services sections/content | Functional content page |
| `/programs` | `src/pages/public/ProgramsPage.tsx` | PublicLayout + programs sections/content | Functional content page |
| `/transformations` | `src/pages/public/TransformationsPage.tsx` | PublicLayout + TransformationsHero/TransformationGallery/TransformationStandards/TransformationsCTA | Functional page shell; gallery shows empty state because no approved records |
| `/testimonials` | `src/pages/public/TestimonialsPage.tsx` | PublicLayout + hero/standards/list/CTA | Functional page shell; empty state because no approved records |
| `/pricing` | `src/pages/public/PricingPage.tsx` | PublicLayout + pricing sections/content | Functional page; prices are `null` and rendered as "Contact for pricing" |
| `/contact` | `src/pages/public/ContactPage.tsx` | PublicLayout + form, WhatsApp link, contact info cards | Functional API-backed form (`POST /api/v1/contact-messages`) |
| `*` | `src/pages/public/NotFoundPage.tsx` | PublicLayout | Functional not-found page |

## Authentication route
| URL | Guard | Page/component | Status |
|---|---|---|---|
| `/login` | `GuestRoute` (`src/routes/guards/GuestRoute.tsx`) | `src/pages/public/LoginPage.tsx` | Functional API-backed login (`POST /api/v1/auth/login`), role redirect, location-state return. No registration. |
| `/change-password` | `ProtectedRoute` for `coach`/`client`; deliberately outside `MustChangePasswordGuard` | `src/pages/public/ChangePasswordPage.tsx` | Authenticated password change (`POST /api/v1/auth/change-password`). Forced destination while `MustChangePassword` is `true`; EN/AR, no public registration. |

## Coach dashboard routes (protected)
Guard/layout: `<ProtectedRoute allowedRoles={['coach']}>` + `src/layouts/coach/CoachLayout.tsx`.

| URL | Page/component | Status |
|---|---|---|
| `/coach` | `src/pages/coach/CoachOverviewPage.tsx` | **Functional (real API)**. Contact summary + subscription summary + workout summary (`GET /api/v1/coach/workouts/summary`) with honest empty states and links. |
| `/coach/contact-messages` | `src/pages/coach/CoachContactInboxPage.tsx` | **Functional (real API)**. List/detail/search/filter/sort/pagination and status update (`GET/GET id/PATCH status`). |
| `/coach/transformations` | `RoutePlaceholder` via `placeholderRoute(...)` | Placeholder ("Coming soon") |
| `/coach/clients` | `CoachClientsPage` | Implemented: real list/search/filter/sort/pagination; grouped create form with range/enum validation; duplicate-email 409 handling; contact-message prefill via `?fullName=&email=&phoneNumber=` (prefill only, no account creation). |
| `/coach/clients/:clientId` | `CoachClientProfilePage` | Implemented: real grouped profile display/edit, activate/deactivate, coach reset-password, subscriptions section, and **Workout section** (active plan, assign from template/from scratch, edit builder, status change, copy to another client, plan history, recent sessions, lazy-loaded progression chart). No coach-note leak to client. |
| `/coach/applications` | `RoutePlaceholder` | Placeholder |
| `/coach/calendar` | `RoutePlaceholder` | Placeholder |
| `/coach/workouts` | `src/pages/coach/CoachWorkoutsPage.tsx` | **Functional (real API, Phase 3 + S3)**. Tabs: Templates (list/search/create/duplicate/archive-restore/open builder) and Exercise Library (paged search + muscle-group filter + show archived, create/edit, archive/restore, bulk add with created/skipped counts). **«Starter library»** coach-only button opens `StarterLibraryDialog` (lazy `ppl.json`, preview, idempotent non-destructive import, progress/summary/retry; nothing imported automatically). No fake data. |
| `/coach/workouts/builder` | `src/pages/coach/CoachWorkoutBuilderPage.tsx` | **Functional (real API, Phase 3 + S1)**. Shared builder for templates and client plans (`mode=template|plan`, optional `templateId`, `planId`, `clientId`). DnD + Up/Down reorder, library picker, inline «Can't find it? Create exercise» (reuses `ExerciseFormFields` + `POST /api/v1/coach/exercises`), per-row external video link + «Edit video link» (`PUT /api/v1/coach/exercises/{id}` with global-impact warning and field errors), validation, unsaved-changes guard, nested server error mapping, full-tree save. Private coach notes labeled private (plan mode only). |
| `/coach/nutrition` | `RoutePlaceholder` | Placeholder |
| `/coach/nutrition/builder` | `RoutePlaceholder` | Placeholder |
| `/coach/assessments` | `RoutePlaceholder` | Placeholder |
| `/coach/progress` | `RoutePlaceholder` | Placeholder |
| `/coach/subscriptions` | `RoutePlaceholder` | Placeholder |
| `/coach/payments` | `RoutePlaceholder` | Placeholder |
| `/coach/analytics` | `RoutePlaceholder` | Placeholder |
| `/coach/settings` | `RoutePlaceholder` | Placeholder |

Notes:
- Coach navigation config: `src/layouts/coach/coachNavigation.ts` (grouped sections). Research evidence noted transformations appears last in nav array order.
- Placeholder routes are intentional; no fake data/business actions.

## Client portal routes (protected)
Guard/layout: `<ProtectedRoute allowedRoles={['client']}>` + `src/layouts/client/ClientLayout.tsx`.

| URL | Page/component | Status |
|---|---|---|
| `/client` | `ClientDashboardPage` | Functional client dashboard (real API data) including workout card (today/rest/no plan, updated-recently indicator). |
| `/client/assessment` | `RoutePlaceholder` | Placeholder |
| `/client/workout` | `src/pages/client/ClientWorkoutPage.tsx` | **Functional (real API, Phase 3 + S1)**. Active plan overview, Egypt-weekday today highlight, rest-day/no-plan states, WhatsApp contact on no-plan, start/resume today's session, backfill up to 14 days (date picker), phone-first logger with autosave/prefill/complete/same-day rule, external exercise video links (`target="_blank" rel="noopener noreferrer"`, never iframe). Never shows coach notes. |
| `/client/workout/history` | `src/pages/client/ClientWorkoutHistoryPage.tsx` | **Functional (real API, Phase 3)**. Own sessions list with expandable set details and lazy-loaded recharts progression chart (per exercise) with honest empty state. |
| `/client/nutrition` | `RoutePlaceholder` | Placeholder |
| `/client/water` | `RoutePlaceholder` | Placeholder |
| `/client/progress` | `RoutePlaceholder` | Placeholder |
| `/client/check-ins` | `RoutePlaceholder` | Placeholder |
| `/client/subscription` | `RoutePlaceholder` | Placeholder |
| `/client/profile` | `ClientProfilePage` | Functional editable own-profile form: personal/goal/training/health/emergency groups; dashboard-consistent completion indicator; password-change entry point; EN/AR RTL; never shows `CoachNotes`. |

Notes:
- Client dashboard/completion uses `GET /api/v1/client/dashboard` (ClientOnly; identity from JWT); profile reads/writes use `GET/PUT /api/v1/client/profile`.
- `MustChangePasswordGuard` (`src/routes/guards/MustChangePasswordGuard.tsx`) wraps all routes except `/change-password` and redirects authenticated users with `MustChangePassword=true`. Backend authorization remains authoritative.
- Client navigation config: `src/layouts/client/clientNavigation.ts`.
- **Route-level code splitting (M3):** all coach and client area pages are loaded via `lazyPage` (`src/routes/lazyRoute.tsx`) inside `<Suspense fallback={<RouteFallback />}>` (accessible `role="status"`, `aria-live="polite"`, `aria-busy="true"`). Public routes, paths, guards, and i18n namespace loading are unchanged; the recharts progression chart and `ppl.json` remain separate lazy chunks.

## Developer / internal routes (development only)
Condition: rendered only when `import.meta.env.DEV` is true (stripped from production build).

| URL | Page/component | Status |
|---|---|---|
| `/dev/components` | `src/dev/ComponentShowcase.tsx` (lazy) | Functional dev QA gallery for UI primitives |
| `/dev/transformations` | `src/dev/TransformationPreview.tsx` (lazy) | Functional dev preview with explicit QA fixtures; filtered to publishable records; no public data fabrication |

## Non-UI endpoints referenced by frontend
| Endpoint | Used by | Purpose |
|---|---|---|
| `POST /api/v1/contact-messages` | Contact page | Submit contact inquiry |
| `POST /api/v1/auth/login` | Login/AuthProvider | Authenticate |
| `POST /api/v1/auth/refresh` | AuthProvider/API client | Restore/refresh session |
| `POST /api/v1/auth/logout` | AuthProvider | Revoke refresh token |
| `POST /api/v1/auth/change-password` | ChangePasswordPage | Verify current password, set new password, clear `MustChangePassword`, revoke other refresh tokens (204) |
| `GET /api/v1/auth/me` | AuthProvider/auth checks | Current user incl. `MustChangePassword`; backend remains authoritative |
| `GET /api/v1/contact-messages/summary` | Coach overview | Dashboard counts |
| `GET /api/v1/contact-messages` | Coach inbox | Paged/filtered list |
| `GET /api/v1/contact-messages/{id}` | Coach inbox | Detail |
| `PATCH /api/v1/contact-messages/{id}/status` | Coach inbox | Status update |
| `GET /api/v1/client/dashboard` | Client dashboard/profile | Own profile summary + profile completion (ClientOnly; original five fields only) |
| `GET /api/v1/client/profile` | ClientProfilePage | Own full editable profile (ClientOnly); no `CoachNotes` |
| `PUT /api/v1/client/profile` | ClientProfilePage | Save own allowed profile fields (ClientOnly); Email/Role/IsActive/CoachNotes/CreatedAt not editable |
| `POST /api/v1/coach/clients/{id}/reset-password` | CoachClientProfilePage | Coach-only one-time temporary password; revokes all client tokens; sets `MustChangePassword` |
| `GET/POST/PUT/PATCH ... /api/v1/coach/exercises*` | CoachWorkoutsPage / builder | Exercise library (paged list, create/edit, archive/restore, bulk add). |
| `GET/POST/PUT/PATCH/POST duplicate /api/v1/coach/workout-templates*` | CoachWorkoutsPage / builder | Workout templates CRUD + duplicate + archive/restore. |
| `GET/POST /api/v1/coach/clients/{clientId}/workout-plans` | CoachClientProfilePage / builder | List/assign client plans (full-tree replace). |
| `GET/PUT /api/v1/coach/workout-plans/{id}` | CoachClientProfilePage / builder | Get/edit assigned plan. |
| `PATCH /api/v1/coach/workout-plans/{id}/status` | CoachClientProfilePage | Activate/archive a plan. |
| `POST /api/v1/coach/workout-plans/{id}/copy-to/{clientId}` | CoachClientProfilePage | Copy a plan to another client. |
| `GET /api/v1/coach/clients/{clientId}/workout-sessions` | CoachClientProfilePage | Coach read-only client session history. |
| `GET /api/v1/coach/clients/{clientId}/exercise-progress` | CoachClientProfilePage | Coach read-only client progression. |
| `GET /api/v1/coach/workouts/summary` | CoachOverviewPage | Workout summary cards. |
| `GET /api/v1/client/workout/plan` | ClientWorkoutPage | Own active plan (no coach notes). |
| `GET /api/v1/client/workout/today` | ClientWorkoutPage / ClientDashboardPage | Own active plan + today day/session + last set values (no coach notes). |
| `POST /api/v1/client/workout/sessions` | ClientWorkoutPage | Start/resume own session (today or backfill within backend rule). |
| `PUT /api/v1/client/workout/sessions/{sessionId}/sets` | ClientWorkoutPage | Upsert own set logs (autosave). |
| `POST /api/v1/client/workout/sessions/{sessionId}/complete` | ClientWorkoutPage | Complete own session (same-day edit rule). |
| `DELETE /api/v1/client/workout/sessions/{sessionId}/sets/{setLogId}` | ClientWorkoutPage | Delete own set log. |
| `GET /api/v1/client/workout/history` | ClientWorkoutHistoryPage | Own workout history. |
| `GET /api/v1/client/workout/progress` | ClientWorkoutHistoryPage | Own progression by exercise name. |
