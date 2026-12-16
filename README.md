# SHIHAB SHAABAN — Personal Training & Fitness Coaching

Frontend for the fitness coaching platform. The public Contact page submits to the ASP.NET Core
API, and the coach area now includes a real, database-backed Overview and Contact Inbox. Other
coach/client modules remain deliberate placeholders until their own tasks are implemented.

## Requirements

- Node.js >= 20.19 (verified on Node 24)
- npm >= 10

## Commands

```bash
npm install       # install dependencies
npm run dev       # start the Vite dev server (http://localhost:5173)
npm run typecheck # run TypeScript project checks
npm run lint      # run ESLint
npm run build     # typecheck + production build to dist/
npm run preview   # serve the production build locally

# Browser integration tests (backend must already be running)
npm run test:e2e:install  # install Chromium once
npm run test:e2e          # run the Playwright suite
```

## Stack

React 19, TypeScript 5.9 (strict), Vite 8, Tailwind CSS 4 (Vite plugin), React Router 7,
Lucide React, Recharts 3, dnd-kit, i18next / react-i18next, ESLint 10 with typescript-eslint.

## Architecture

```
src/
  app/            App composition and global providers
  assets/         Local static assets
  components/     ui/ (primitives) and common/ (shared app components)
  config/         Brand constants and environment configuration
  features/       Feature modules (auth, clients, assessments, ...)
  hooks/          Shared React hooks
  i18n/           i18next instance and locale resources
  layouts/        Page layouts
  pages/          public/, coach/, client/ route pages
  routes/         Route definitions
  services/       API/service boundary (frontend uses src/lib/api)
  styles/         Global CSS entry and Tailwind theme tokens
  types/          Shared TypeScript types
  utils/          Pure helpers
public/
  images/         coach/, transformations/, exercises/ (placeholders only)
  logo/
```

Path alias `@/*` resolves to `src/*`.

## Brand and theming

`src/config/brand.ts` is the single source of truth for brand name, descriptor, colors,
typography, and WhatsApp number. `src/utils/applyBrand.ts` publishes those values as CSS
custom properties before render; `src/styles/index.css` maps them to Tailwind tokens such as
`bg-brand-primary` and `text-brand-text`. Consume brand values in React via `useBrand()`.

## Environment

Copy `.env.example` to `.env` (or `.env.development`) for local overrides. Only `VITE_*` variables
are exposed to the browser; never place secrets in frontend code or environment files committed to
the repo. For local development against the API, set `VITE_API_BASE_URL=http://localhost:5180`.
Playwright sets this value for its Vite web server automatically; it expects the backend at
`http://localhost:5180`. `E2E_COACH_PASSWORD` and `E2E_CLIENT_PASSWORD` are required and must
match the development secrets; optional overrides are `E2E_API_BASE_URL`, `E2E_COACH_EMAIL`,
`E2E_CLIENT_EMAIL`, and `E2E_JWT_KEY`.

## Backend (ASP.NET Core)

The backend lives in backend/ (solution: backend/ShihabShaaban.sln).

### Backend requirements
- .NET SDK 10.0+
- SQL Server / LocalDB

### Backend setup
```bash
cd backend
dotnet restore
dotnet build
```

Configure required values (user-secrets or environment variables):
- ConnectionStrings:DefaultConnection
- Jwt:Issuer
- Jwt:Audience
- Jwt:SigningKey (strong secret, 32+ chars)

Development-only account seeding (secrets/env only, never outside `Development`):
- DevelopmentAccounts:Coach:Email, DevelopmentAccounts:Coach:Password, optional DevelopmentAccounts:Coach:FullName
- DevelopmentAccounts:Client:Email, DevelopmentAccounts:Client:Password, optional DevelopmentAccounts:Client:FullName

Other optional values:
- Cors:AllowedOrigins (frontend origins)
- Database:AutoMigrateOnStartup (Development convenience)

### Database migration / seed
```bash
cd backend
dotnet ef database update --project src/ShihabShaaban.Infrastructure --startup-project src/ShihabShaaban.API
# or apply migrations + seed in one step:
dotnet run --project src/ShihabShaaban.API -- --migrate
```

### Run API
```bash
cd backend
dotnet run --project src/ShihabShaaban.API
```

The `http` launch profile listens on `http://localhost:5180`; CORS allows
`http://localhost:5173` and `https://localhost:5173` in Development.
Swagger (Development): https://localhost:<port>/swagger

### Auth/session note
The frontend stores access/refresh tokens in `localStorage` for the SPA flow, restores a session
via `/api/v1/auth/refresh`, and refreshes at most once per protected request on a `401` response.
Refresh calls are single-flight, auth endpoints and `403` responses never trigger a refresh, and
failed refresh or logout clears both client state and browser storage. This is a documented
tradeoff: `localStorage` is more XSS-sensitive than HttpOnly cookies. A production migration to
HttpOnly secure refresh cookies requires coordinated CORS, CSRF, same-site, and HTTPS changes and
is not part of this implementation.

### Development seed note
appsettings.Development.json contains local-development-only JWT/CORS/LocalDB defaults. The two test-account emails and passwords live only in User Secrets or environment variables under `DevelopmentAccounts:*`; no password is stored in appsettings. Do not use development secrets/credentials in real environments.

## Task 17 integration notes

- Coach routes are guarded in the UI by `ProtectedRoute` and enforced on the API with the
  `CoachOnly` policy. Other coach/client nav items remain honest placeholders.
- `GET /api/v1/contact-messages/summary` returns `total`, `new`, `read`, `replied`, and
  `archived` counts from `ContactMessages`.
- `GET /api/v1/contact-messages` accepts `status`, `search`, `sort=newest|oldest`, `page`, and
  `pageSize` (max 100) and returns `items`, `page`, `pageSize`, `totalCount`, and `totalPages`.
- `GET /api/v1/contact-messages/{id}` and `PATCH /api/v1/contact-messages/{id}/status` are
  coach-only; statuses are `New`, `Read`, `Replied`, and `Archived`.
- E2E tests submit one isolated contact row and global teardown deletes only the recorded ID via
  `sqlcmd`. Login is rate-limited to 10 attempts per 10 minutes per IP; restart the API to reset
  in-memory counters between repeated full runs if needed.
- `npm audit` is clean after patching `cross-spawn` and `minimatch`. NuGet advisories remain for
  `Microsoft.Extensions.Identity.Core` and transitive `System.Security.Cryptography.Pkcs`; see
  `backend/README.md`.
