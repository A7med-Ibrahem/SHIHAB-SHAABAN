# Current Project Status

Snapshot date: 2026-12-24 (Phase 3 M5 + Starter Library S1–S5 final local verification). Based on the current uncommitted worktree plus REAL local verification results in `docs/TESTING_AND_QA.md`, `docs/reports/PHASE3_WORKOUTS_REPORT.md`, `docs/STARTER_LIBRARY.md`, and this round's command output.

## Executive status

The platform is a real API-backed application, not a fake-data demo. Phase 1 (client profile/password policy), Phase 2 (subscriptions and manual payments), Phase 3 (M1–M5: internal workout library, templates, client plans, sessions, coach/client UI, E2E, bundle splitting, production-readiness), and the Starter Library addendum (S1–S5: faster video-link flow, 37 real exercises + 2 PPL templates + 37 verified YouTube links, coach-only lazy idempotent import, validation script, docs) are implemented locally. Everything remains **uncommitted/unpushed**. No commit, push, deployment, production database access, or production configuration access was performed.

Locked rules honored: single coach, no public registration, no payment gateway, no fake data in app/seeders (starter pack only via explicit coach import), EN default + AR RTL, `shihab-language` storage key, no public-page redesign, nothing from Phase 3 is public, no package upgrades or new npm packages, and no changes to the Phase 3 migration/schema for S1–S4.

## Completed / implemented

### Frontend

- Public site: Home, About, Services, Programs, Transformations, Testimonials, Pricing, Contact, Login, Not Found (unchanged behavior).
- EN/AR i18n (`phase1`, `phase2`, `phase3` namespaces) with `shihab-language` persistence, English default LTR, Arabic RTL.
- Coach shell, Overview, Contact Inbox, Client Management, Coach Client Profile.
- Coach Phase 2: plans, subscriptions, payments, summary cards, filters, CSV export, WhatsApp actions, client profile subscription section.
- Client portal: dashboard, editable profile, change password, subscription page.
- **Phase 3 coach UI:** workouts hub (exercise library + templates + «Starter library» dialog), shared workout builder (template/plan modes, DnD + Up/Down reorder, library picker, validation, unsaved-changes guard, nested server error mapping, full-tree save), coach client profile Workout section (assign/edit/status/copy/history/sessions/lazy progression chart), coach overview workout summary cards.
- **Phase 3 client UI:** «My workout» (today/rest/no-plan, start/resume, 14-day backfill date picker), phone-first set logger (autosave, last-values prefill, per-set saved/saving/error, complete session, same-day rule), workout history with expandable sets and lazy recharts progression chart, dashboard workout card.
- **Starter Library (S1–S5):** inline «Can't find it? Create exercise» in the builder using shared `ExerciseFormFields`; per-row external video control + «Edit video link» dialog with global-impact warning and server field errors; external `target="_blank" rel="noopener noreferrer"` links on coach client-profile and client workout pages (no iframe); coach-only `StarterLibraryDialog` with lazy `ppl.json`, preview, idempotent non-destructive import (concurrency 4, retry, summary); `scripts/validate-starter-pack.mjs` + `npm run validate:starter-pack`.
- **Route-level code splitting (M3):** all coach/client area pages lazy-loaded via `src/routes/lazyRoute.tsx` + `RouteFallback` (accessible `role="status"`, `aria-live="polite"`, `aria-busy="true"`); recharts and `ppl.json` remain separate lazy chunks; public routes/paths/guards/i18n namespace loading unchanged.

### Backend

- ASP.NET Core .NET 10 layered API with health endpoints, contact messages, JWT auth/login/refresh/logout/me/change-password, role policies, DB-backed active-user check on token validation, and fixed-window IP rate limiting. Development-only headroom on `auth-login` (200) and `auth-refresh` (600); Production keeps strict 10 and 30.
- Coach client-management endpoints, Phase 1 client foundation/profile, Phase 2 subscriptions/payments/CSV, Phase 3 28 protected workout endpoints.
- Soft removal (`IsRemoved`/`RemovedAtUtc`) on plan days/exercises protects training history; 3 CASCADE and 10 NO ACTION FKs.
- Additive migrations: `20261214140425_InitialCreate`, `20261220115711_Phase1ClientProfileAndPasswordPolicy`, `20261221080410_Phase2SubscriptionsAndPayments`, `20261222070159_Phase3WorkoutLibraryAndPlans`.
- Idempotent SQL scripts: `backend/migrations-sql/phase2*.sql`, `backend/migrations-sql/phase3.sql`, `backend/migrations-sql/phase3_console.sql`.
- No backend or schema change was needed for S1–S4; all starter/video-link flows reuse `POST/PUT /api/v1/coach/exercises`.

### Verification evidence (REAL, 2026-12-24)

- `dotnet build backend/ShihabShaaban.slnx -c Release`: `0 Error(s), 21 Warning(s)` (existing NuGet advisories + one CS0105).
- `dotnet test backend/ShihabShaaban.slnx -c Release`: `Passed! - Failed: 0, Passed: 146, Skipped: 0, Total: 146`.
- `npm run typecheck`, `npm run lint`, `npm run build`: PASS.
- `npm run validate:starter-pack`: `PASS: 37 exercises, 2 templates, 37 verified watch links, 0 search links` (all 37 links checked via YouTube oembed HTTP 200).
- Playwright (all 16/16 PASS): `e2e/phase3.spec.ts` 4/4; `e2e/phase1.spec.ts` 4/4; `e2e/phase2.spec.ts` 2/2; `e2e/task17.spec.ts` 6/6. Phase 1/2/Task 17 re-run together: `12 passed`.
- Bundle: main chunk `1,014.73 kB` (gzip `254.32 kB`) → `640.69 kB` (gzip `169.30 kB`); lazy `WorkoutProgressionChart` `421.70 kB` (gzip `118.85 kB`), lazy `ppl` `43.67 kB` (gzip `8.44 kB`). Pre-existing >500 kB warning remains.
- Phase 3 production-readiness: `phase3_console.sql` `GO=0`, `SET XACT_ABORT ON;`, 1 transaction, idempotency guard, 9 new tables, 3 CASCADE, 10 NO ACTION; 28/28 Phase 3 routes return `401` anonymously; approved migration id present and no unapproved id anywhere; no real production credentials in repo docs; `git status` clean of sensitive/temp files.
- Proven login-flake root cause and fix documented in `docs/TESTING_AND_QA.md`.

## Partially completed / placeholder

- Transformation and testimonial content is intentionally empty until the coach provides real approved material.
- Pricing page remains structured without prices by design.
- Hero video CTA remains nonfunctional because no real video URL is configured.

## Pending / not implemented

- Nutrition management.
- Progress tracking, check-ins, measurements, and water backend (workout progression chart exists).
- File upload/media storage.
- Self-service forgotten-password email flow; coach reset is the supported path.
- Public registration (intentionally disabled).
- Payment gateway (intentionally excluded).
- HttpOnly secure refresh-cookie migration.
- Real transformation/testimonial content.
- Production deployment verification and coach-reviewed Starter Library import on production (after deployment).

## Known limitations / caveats

- Auth tokens remain in browser `localStorage` for the current SPA flow.
- Production keeps strict `auth-login = 10` and `auth-refresh = 30` per 10 minutes per IP; Development-only headroom avoids `429` during repeated local E2E runs. In-memory counters reset on API restart.
- CORS fallback allows only `https://localhost` when no origins are configured.
- Dev seeder is development-only and does not reset existing passwords.
- 21 NuGet advisories / warnings remain unresolved; they are warnings, not test failures.
- Frontend build emits the pre-existing >500 kB chunk warning (lazy recharts chunk).
- Vite emits non-blocking `EBUSY` warnings for Visual Studio index files.
- No frontend unit/component test framework and no separate backend integration-test project.
- E2E depends on the local API, LocalDB, development secrets, and the approved temp env helper.
- The worktree is dirty/uncommitted; no commit or push was made.

## Production handoff status

Production steps are **not verified** and were not attempted. Safe order (`docs/PRODUCTION_MIGRATIONS.md`):

1. Full backup + small `SELECT INTO` backup of `Users` and `ClientProfiles` with count check.
2. Run `backend/migrations-sql/phase3_console.sql` once in the web SQL console; verification SELECTs show 4 migrations and 9 empty new tables.
3. Confirm the OLD backend still works; close the local backend.
4. Publish the backend (never open/copy `appsettings.Production.json`); test `/api/v1/health`, `/api/v1/health/db`, login, contact form, and a Phase 3 endpoint returning `401` without a token.
5. Only then `git push` and publish the frontend last; confirm EN/AR RTL and unchanged public pages.
6. Optionally import the Starter Library explicitly from the coach workouts page after reviewing cues (`docs/STARTER_LIBRARY.md`).

No production command, deployment, config file, or database was accessed in this pass.
