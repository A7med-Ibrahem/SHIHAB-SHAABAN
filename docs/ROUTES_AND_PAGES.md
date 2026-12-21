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
| `/coach` | `src/pages/coach/CoachOverviewPage.tsx` | **Functional (real API)**. Loads contact summary from `GET /api/v1/contact-messages/summary`; shows account info and links. |
| `/coach/contact-messages` | `src/pages/coach/CoachContactInboxPage.tsx` | **Functional (real API)**. List/detail/search/filter/sort/pagination and status update (`GET/GET id/PATCH status`). |
| `/coach/transformations` | `RoutePlaceholder` via `placeholderRoute(...)` | Placeholder ("Coming soon") |
| `/coach/clients` | `CoachClientsPage` | Implemented: real list/search/filter/sort/pagination; grouped create form with range/enum validation; duplicate-email 409 handling; contact-message prefill via `?fullName=&email=&phoneNumber=` (prefill only, no account creation). |
| `/coach/clients/:clientId` | `CoachClientProfilePage` | Implemented: real grouped profile display/edit, activate/deactivate, and coach reset-password confirmation + one-time result dialog (copy + WhatsApp link without password in URL). |
| `/coach/applications` | `RoutePlaceholder` | Placeholder |
| `/coach/calendar` | `RoutePlaceholder` | Placeholder |
| `/coach/workouts` | `RoutePlaceholder` | Placeholder |
| `/coach/workouts/builder` | `RoutePlaceholder` | Placeholder |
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
| `/client` | `ClientDashboardPage` | Functional client dashboard (real API data) |
| `/client/assessment` | `RoutePlaceholder` | Placeholder |
| `/client/workout` | `RoutePlaceholder` | Placeholder |
| `/client/workout/history` | `RoutePlaceholder` | Placeholder |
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
