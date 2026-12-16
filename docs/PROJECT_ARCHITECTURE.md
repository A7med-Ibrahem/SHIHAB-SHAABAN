# Project Architecture

## High-level architecture
The solution is a split frontend + backend monorepo-style workspace (no git repo at root).

```text
Browser (React SPA)
  -> Vite dev server / static build
  -> calls ASP.NET Core API (/api/v1/*) via fetch
      -> Application/Infrastructure services
      -> EF Core (AppDbContext)
      -> SQL Server / LocalDB
```

## Frontend architecture

### Entry/bootstrap
- `src/main.tsx`: imports global CSS, applies brand tokens (`applyBrandToDocument(brand)`) and initial document language (`applyDocumentLanguage(initialLocale)`) before render, mounts `App`.
- `src/app/App.tsx`: composes `AppProviders` + `AppRoutes`.

### Provider stack (`src/app/providers/AppProviders.tsx`)
Order (outer -> inner):
1. `I18nextProvider` (`i18n`)
2. `BrandProvider` (`brand` config)
3. `DocumentLanguageSync` (calls `useDocumentLanguage()`)
4. `BrowserRouter`
5. `AuthProvider`
6. `ToastProvider`

### Routing architecture
- Central path constants: `src/routes/routePaths.ts`.
- Route composition: `src/routes/AppRoutes.tsx`.
- Public routes: `src/routes/publicRoutes.tsx` under `PublicLayout`.
- Coach routes: `src/routes/coachRoutes.tsx` under `ProtectedRoute allowedRoles={['coach']}` + `CoachLayout`.
- Client routes: `src/routes/clientRoutes.tsx` under `ProtectedRoute allowedRoles={['client']}` + `ClientLayout`.
- Placeholder helper: `src/routes/placeholderRoute.tsx` + `src/components/common/RoutePlaceholder.tsx`.
- Dev-only routes: `/dev/components`, `/dev/transformations` lazy-loaded behind `import.meta.env.DEV`.
- Error boundary: route-level `errorElement={<RouteErrorPage />}`.

### Route guards (frontend UX only)
- `src/routes/guards/ProtectedRoute.tsx`: waits for auth `pending`; redirects unauthenticated to `/login` with `state.from`; redirects wrong role to own area.
- `src/routes/guards/GuestRoute.tsx`: blocks authenticated users from `/login` and redirects by role.
- Real authorization is enforced by backend JWT + role policies.

### Auth/session architecture
- State model: `src/features/auth/types.ts` (`pending | authenticated | unauthenticated`).
- Storage: `src/features/auth/authStorage.ts` localStorage keys `ss_auth_access_token`, `ss_auth_refresh_token`, `ss_auth_user`.
- Provider: `src/features/auth/AuthProvider.tsx`.
  - On mount restores session via refresh token if present.
  - `refreshSession()` is single-flight (`refreshInFlight` ref).
  - Installs API auth bridge (`configureApiAuthBridge`) for 401 retry integration.
  - `login()` calls `/api/v1/auth/login`; maps 401/429/network errors.
  - `logout()` attempts `/api/v1/auth/logout` then always clears local state/storage.
- Tradeoff: localStorage token storage is XSS-sensitive; HttpOnly cookie migration not implemented.

### API client architecture (`src/lib/api/client.ts`)
- Base URL: `env.apiBaseUrl` from `VITE_API_BASE_URL` (`src/config/env.ts`, trims trailing slash).
- `apiRequest<T>()` adds JSON headers, bearer token (except when `skipAuth`), handles 204/no-content and error payload normalization.
- 401 handling: for non-auth endpoints only, attempts one refresh via configured bridge (`_retried` guard), retries once with new token; on refresh failure calls `onAuthFailure()`.
- Auth endpoints (`/api/v1/auth/login|refresh|logout`) never trigger refresh-retry loop.
- `ApiError` carries `status` and payload.

### State management
- No Redux/Zustand/global store library.
- React context used for brand, auth, toast.
- Route/page-local `useState`/`useEffect` used for forms and coach inbox/dashboard data.
- Feature data for public transformations/testimonials is static local arrays (empty by design).

### Styling/i18n architecture
- Brand tokens published to CSS variables; Tailwind utilities mapped in `src/styles/index.css`.
- i18next single instance (`src/i18n/index.ts`) with namespaces: `translation`, `common`, `navigation`, `language`, `brand`, `ui`, `public`, `coach`, `client`, `pages`.
- Locale persistence key `shihab-language`; English default; no browser-language auto-detect.
- `applyDocumentLanguage()` sets `html.lang`, `html.dir`, and active font stack.

### SEO/public metadata
- `src/components/common/seo/SeoHead.tsx` and `useDocumentMetadata` used by pages/layouts.
- `public/robots.txt` disallows `/login`, `/coach`, `/client`, `/api/`.
- `public/sitemap.xml` lists 8 public URLs.

## Backend architecture

### Solution/layering (`backend/ShihabShaaban.slnx`)
- **Domain** (`ShihabShaaban.Domain`): entities/enums only.
- **Application** (`ShihabShaaban.Application`): DTOs, interfaces, common errors.
- **Infrastructure** (`ShihabShaaban.Infrastructure`): EF Core DbContext/config/migrations, auth services, business services, DI, seeder.
- **API** (`ShihabShaaban.API`): controllers, Program bootstrap, auth/rate-limit/CORS/Swagger.
- **Tests** (`ShihabShaaban.UnitTests`): xUnit tests for services/seeder.

### Runtime pipeline (`backend/src/ShihabShaaban.API/Program.cs`)
1. Bind `JwtOptions`; register controllers/problem-details/exception handler.
2. Configure CORS policy `Frontend` (configured origins or fallback `https://localhost`).
3. Configure rate limiting (`contact-submit`, `auth-login`, 429 on reject).
4. Configure JWT bearer auth + role policies `CoachOnly`/`ClientOnly`.
5. Configure Swagger.
6. Register infrastructure services/DbContext.
7. Optional startup migration/seed: `--migrate` arg or `Database:AutoMigrateOnStartup=true` in Development. Applies migrations, then runs Development seeder only in Development.
8. Middleware order: exception handler -> (Swagger in Development) -> HTTPS redirection -> CORS -> RateLimiter -> Authentication -> Authorization -> MapControllers.

### Backend service boundaries
- `IAuthService` / `AuthService`: login, refresh rotation/reuse detection, logout, current user lookup.
- `IContactMessageService` / `ContactMessageService`: create/list/filter/sort/page/summary/get/update-status.
- `IJwtTokenService` / `JwtTokenService`: access token + refresh token + SHA-256 hash.
- `IPasswordHasher` / `PasswordHasherService`: ASP.NET Identity password hasher wrapper.
- `DevelopmentAccountSeeder`: dev-only idempotent Coach/Client seed.

### Data architecture
- EF Core `AppDbContext` with `Users`, `ClientProfiles`, `ContactMessages`, `RefreshTokens`.
- Unique indexes: `Users.NormalizedEmail`, `ClientProfiles.UserId`, `RefreshTokens.TokenHash`.
- Relationships: User 1..1 ClientProfile (Restrict delete), User 1..many RefreshTokens (Cascade).
- Enum storage: strings (`UserRole`, `ContactMessageStatus`).

## Frontend-backend integration (current real endpoints)
| Frontend usage | API |
|---|---|
| Public contact form (`ContactPage`) | `POST /api/v1/contact-messages` |
| Login (`LoginPage` / `AuthProvider`) | `POST /api/v1/auth/login` |
| Session restore / 401 retry | `POST /api/v1/auth/refresh` |
| Logout | `POST /api/v1/auth/logout` |
| Coach dashboard summary | `GET /api/v1/contact-messages/summary` |
| Coach inbox list/detail/status | `GET /api/v1/contact-messages`, `GET /api/v1/contact-messages/{id}`, `PATCH /api/v1/contact-messages/{id}/status` |
| Current user (available via auth API) | `GET /api/v1/auth/me` |

## Deployment/runtime notes (current local workflow)
- Frontend dev: `npm run dev` (`http://localhost:5173`).
- Backend dev: `dotnet run --project src/ShihabShaaban.API --launch-profile http` (`http://localhost:5180`).
- CORS allows localhost 5173 HTTP/HTTPS in Development.
- Playwright starts Vite only; backend must already be running.