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

## Coach dashboard routes (protected)
Guard/layout: `<ProtectedRoute allowedRoles={['coach']}>` + `src/layouts/coach/CoachLayout.tsx`.

| URL | Page/component | Status |
|---|---|---|
| `/coach` | `src/pages/coach/CoachOverviewPage.tsx` | **Functional (real API)**. Loads contact summary from `GET /api/v1/contact-messages/summary`; shows account info and links. |
| `/coach/contact-messages` | `src/pages/coach/CoachContactInboxPage.tsx` | **Functional (real API)**. List/detail/search/filter/sort/pagination and status update (`GET/GET id/PATCH status`). |
| `/coach/transformations` | `RoutePlaceholder` via `placeholderRoute(...)` | Placeholder ("Coming soon") |
| `/coach/clients` | `CoachClientsPage` | Implemented (real coach client list/search/filter/sort/pagination + create) |
| `/coach/clients/:clientId` | `CoachClientProfilePage` | Implemented (real client details/edit/activate-deactivate) |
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
| `/client/profile` | `ClientProfilePage` | Functional read-only own-profile view |

Notes:
- Client dashboard/profile use `GET /api/v1/client/dashboard` (ClientOnly; identity from JWT).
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
| `GET /api/v1/auth/me` | API exists (auth) | Current user; frontend auth flow primarily uses login/refresh payloads + stored user |
| `GET /api/v1/contact-messages/summary` | Coach overview | Dashboard counts |
| `GET /api/v1/contact-messages` | Coach inbox | Paged/filtered list |
| `GET /api/v1/contact-messages/{id}` | Coach inbox | Detail |
| `PATCH /api/v1/contact-messages/{id}/status` | Coach inbox | Status update |
| `GET /api/v1/client/dashboard` | Client dashboard/profile | Own profile summary + profile completion (ClientOnly) |
