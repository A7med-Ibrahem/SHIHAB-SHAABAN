# Current Project Status

Snapshot date: 2026-12-20 (Phase 1 Client Foundation addendum). Earlier audit date: 2026-12-16. Based on code inspection + existing reports + Task 17/17.1 checkpoint + Client Management implementation verification + Phase 1 command evidence below.

## Executive status
The project has a real, working frontend public website plus a real backend-backed coach contact inbox/auth flow and a real Coach-managed Client Management flow (list/search/filter/create/view/edit/activate-deactivate). Most other coach and all client business modules remain planned placeholders. The platform is **not** a fake-data demo: empty states are intentional.

## Completed / implemented

### Frontend
- Brand/token system, Tailwind 4 theme mapping, Montserrat/Cairo typography.
- EN/AR i18n with `shihab-language` persistence, English default, RTL/LTR document sync.
- Public layout: navbar, mobile menu, footer, WhatsApp CTA/link.
- Public pages implemented: Home, About, Services, Programs, Transformations, Testimonials, Pricing, Contact, Login, Not Found.
- Contact form submits to real API and handles validation/rate-limit/network errors.
- Login page authenticates against real API and redirects by role.
- Coach layout shell + navigation.
- Client layout shell + navigation.
- Coach Overview (`/coach`) fetches real contact summary.
- Coach Contact Inbox (`/coach/contact-messages`) supports real list/detail/filter/search/sort/pagination/status updates.
- Coach Client Management (`/coach/clients`, `/coach/clients/:clientId`) supports real server-side list/search/filter/sort/pagination, client creation, profile view/edit, and activate/deactivate with confirmation.
- Auth guard behavior for protected/guest routes.
- Dev-only QA routes for UI showcase and transformation preview.

### Backend
- ASP.NET Core .NET 10 API with layered solution.
- Health endpoint.
- Contact message create/list/summary/detail/status endpoints.
- JWT auth: login/refresh/logout/me.
- Password hashing via ASP.NET Identity `PasswordHasher<User>`.
- Refresh token hashing (SHA-256), rotation, reuse detection.
- Coach client-management endpoints under `/api/v1/coach/clients` (CoachOnly): list/get/create/update/status.
- Role policies: `CoachOnly`, `ClientOnly`.
- JWT `OnTokenValidated` rejects inactive/missing users (DB-backed active-user check) in addition to login/refresh inactive checks.
- Rate limiting: login and contact submit.
- EF Core SQL Server/LocalDB DbContext + initial migration (no new migration for client management).
- Development-only idempotent Coach/Client seeder with User Secrets/env config.

### Verification evidence
- Tasks 06A/06B/06C/07/08/09-12 reports include typecheck/lint/build pass results.
- Tasks 09-12 browser QA evidence exists (`docs/reports/tasks-09-12-evidence/`).
- Task 17/17.1 checkpoint records: frontend typecheck/lint/build pass; `dotnet build` 0 errors/20 warnings; `dotnet test --no-build` 10/10; E2E 6/6; smoke 15/15.
- Client Management (2026-12-16): frontend typecheck/lint/build pass; `dotnet build` 0 errors (existing NuGet warnings only); `dotnet test` 16/16 pass; local API verification passed for coach/client login, client-blocked-from-coach-endpoint (403), create/update/deactivate/reactivate, deactivated-login blocked (401), duplicate-email blocked (409).
- `test-results/.last-run.json` shows Playwright passed (2026-12-14 18:08:58 local artifact) for prior suite; no new Client Management Playwright spec added.

## Partially completed / placeholder
- Coach modules other than Overview, Contact Inbox, and Client Management: placeholder routes/pages.
- Client portal: most modules remain placeholders; the dashboard, editable profile, and change-password screens are now implemented (see Phase 1 addendum below).
- Transformations/testimonials: real UI components/pages exist, but real approved data records are intentionally empty.
- Pricing: structured page exists, all prices are `null` by design.
- Hero video CTA is present but nonfunctional (`HERO_VIDEO_URL` empty).
- `recharts` and `dnd-kit` are installed but no substantive feature implementation was evidenced.

## Pending / not implemented
- Self-service forgotten-password recovery email/flow (not in Phase 1 scope; coach reset remains the supported path).
- Workout management (domain/API/UI).
- Nutrition management.
- Progress tracking/check-ins/measurements/water backend.
- File upload/media storage for coach/client assets.
- Public registration (intentionally disabled) — no implementation planned.
- Payment gateway (intentionally excluded) — WhatsApp only.
- Public calculators (intentionally excluded).
- HttpOnly secure refresh-cookie auth migration.
- Real transformation/testimonial content (awaiting coach-provided real data).

## Known limitations / caveats
- Auth tokens are stored in browser `localStorage` (XSS-sensitive) by design for current SPA flow.
- No CSRF cookie model because refresh token is not cookie-based.
- Login rate-limited (10/10min/IP) and contact submit rate-limited (5/10min/IP); in-memory counters reset on API restart.
- Refresh/logout endpoints are not rate-limited.
- `CORS` fallback (when no origins configured) allows only `https://localhost` origin.
- Dev seeder runs only on migration/startup-seed path (`--migrate` or `Database:AutoMigrateOnStartup=true` in Development).
- Seeder does not reset existing passwords or change existing roles/active state.
- `ContactPage.tsx` / `LoginPage.tsx` contain `bg-brand-bg` / `font-display` classes not confirmed by `src/styles/index.css` token mapping (possible no-op; verify visually).
- `.env.example` uses `VITE_API_BASE_URL=https://localhost:7189` example while actual local/E2E workflow uses `http://localhost:5180`.
- `backend/src/ShihabShaaban.API/ShihabShaaban.API.http` is stale scaffold (`/weatherforecast`).
- Root has no `.git` repo; task history 01–04/13–16 lacks report files.

## Technical debt / risks
- Dependency advisories: `Microsoft.Extensions.Identity.Core 10.0.6` and transitive `System.Security.Cryptography.Pkcs 9.0.10` (reported during Task 17/17.1).
- Main frontend bundle chunk-size warning reported in Tasks 09-12 build (~602 kB minified, ~161 kB gzip).
- Some feature folders are scaffolds (`.gitkeep`) and may invite accidental placeholder drift.
- No dedicated integration-test project; E2E depends on local running API, LocalDB, secrets, and `sqlcmd` for teardown.

## Blockers
- **HttpOnly refresh-cookie migration** blocked pending coordinated CORS/CSRF/same-site/HTTPS/origin changes (design decision).
- **NuGet advisory remediation** blocked on selecting/verifying safe compatible package updates.
- **Real content/media** blocked on coach-provided real client photos/testimonials/pricing/business facts.
- **Playwright E2E coverage for Client Management** not added in this pass (manual API verification done).

## Current working local credentials/config (from Task 17.1 checkpoint)
- Dev accounts (User Secrets configured locally): `coach@shihab.local` / `client@shihab.local` (passwords stored in local user-secrets; verified working 2026-12-16).
- Backend: `http://localhost:5180` (http profile). Frontend: `http://localhost:5173`.
- DB: LocalDB `ShihabShaabanDb`.
- Note: checkpoint said backend was left running; restart if port/process state is stale.
## Task 18 Addendum (2026-12-16)
- Client Dashboard (`/client`) is now functional: real API-loaded welcome, account overview, profile completion, quick navigation, and honest empty states for workout/nutrition/progress.
- Added read-only `/client/profile` page (own data only, no administrative fields).
- Added ClientOnly `GET /api/v1/client/dashboard` endpoint DTOs/service method; no DB migration.
- Verified: frontend typecheck/lint/build PASS; backend build PASS (0 errors, pre-existing NuGet advisories); backend tests 18/18 PASS; browser login + dashboard/profile (EN + AR/RTL, mobile viewport) PASS; authorization checks PASS (403/403/401 as documented).

## 2026-12-19 update
- Startup hardened: server-only appsettings.Production.json (optional) + stable web.config + clear JWT/startup validation + startup config presence log. Login 500 diagnostics: Diagnostics:ExposeErrorDetails flag (default false) + /api/v1/health/db + version/build in /api/v1/health. PasswordHasher invalid hash returns false (no 500). create-coach CLI added. Vercel-ready: vercel.json rewrite+SPA fallback, env.ts supports empty VITE_API_BASE_URL for same-origin. Leaked prod DB password removed from repo appsettings files (rotate on host). See docs/DEPLOYMENT.md and TASK_HISTORY entry 2026-12-19.

## Phase 1 Client Foundation — 2026-12-20 addendum
- **Status:** implemented and locally verified. All changes are uncommitted; no push, no deployment, and no production DB/config access.
- **Backend:** one additive migration `20261220115711_Phase1ClientProfileAndPasswordPolicy`; generated idempotent SQL at `backend/migrations-sql/phase1.sql`; nullable `ClientProfile` fields with string-backed enums and SQL check constraints; `User.MustChangePassword` with default `false`; `GET/PUT /api/v1/client/profile`; `POST /api/v1/auth/change-password`; `POST /api/v1/coach/clients/{id}/reset-password`; `AuthUserDto.MustChangePassword`; login-like rate limits for change-password and coach reset. `CoachNotes` remains coach-only and is absent from every client-facing DTO/endpoint. Clients cannot edit Email/Role/IsActive/CoachNotes/CreatedAt. Dashboard completion still uses the existing five fields only (full name, email, phone number, date of birth, gender). No weight/body-measurement fields were added.
- **Frontend:** editable `/client/profile` with grouped EN/AR RTL forms; standalone `/change-password`; `MustChangePasswordGuard` wraps all routes except `/change-password`; coach create/edit forms now cover the same profile groups with validation and duplicate-email 409 handling; coach profile reset dialog shows the temporary password once with copy + WhatsApp link that does not contain the password; contact inbox action prefills the coach client form without creating an account. Public pages and brand design were not redesigned.
- **Locked rules preserved:** single coach, no public registration, no payment gateway, no fake data/images, English default LTR + Arabic RTL, `localStorage` key `shihab-language`, no package upgrades, no production config/db secrets changed.
- **Verification evidence (2026-12-20):**
  - `npm run typecheck` PASS; `npm run lint` PASS; `npm run build` PASS (only the pre-existing chunk-size warning).
  - `dotnet build backend/ShihabShaaban.slnx -c Release --no-restore` PASS (8 warnings total, all existing NuGet advisories; 0 errors).
  - `dotnet test backend/ShihabShaaban.slnx -c Release --no-restore` PASS: `Failed: 0, Passed: 36, Skipped: 0, Total: 36`.
  - LocalDB checks: fresh DB result `1 10 10 5 1`; prior-migration DB with existing rows result `1 1 1 1 1 5`; idempotent script rerun clean.
  - Migration script reviewed as guarded/idempotent and ADD-only; no secrets in the generated SQL.
- **Caveat:** `e2e/phase1.spec.ts` was written but not executed here. `http://localhost:5180/api/v1/health` was unavailable and `E2E_API_BASE_URL`, `E2E_COACH_EMAIL`, and `E2E_COACH_PASSWORD` were missing. The spec refuses non-local API URLs, so it must never be pointed at production.
- **Operator doc:** `docs/PRODUCTION_MIGRATIONS.md` contains numbered click-by-step SSMS/MonsterASP instructions in simple Egyptian Arabic, including backup → SQL → SELECT checks → backend publish → health/login checks → rollback.
- **Report:** `docs/reports/PHASE1_CLIENT_FOUNDATION_REPORT.md`.
