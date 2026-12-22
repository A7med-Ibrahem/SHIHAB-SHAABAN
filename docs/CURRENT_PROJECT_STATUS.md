# Current Project Status

Snapshot date: 2026-12-21 (Phase 2 follow-up QA). This status is based on the current uncommitted worktree plus the real local verification results recorded in `docs/TESTING_AND_QA.md` and `docs/reports/PHASE2_SUBSCRIPTIONS_PAYMENTS_REPORT.md`.

## Executive status

The platform is a real API-backed application, not a fake-data demo. Phase 1 (client profile/password policy) and Phase 2 (subscriptions and manual payments) are implemented and locally verified. All Phase 1 and Phase 2 work remains uncommitted. No commit, push, deployment, production database access, or production configuration access was performed.

Phase 2 follows the locked rules: one coach, manual payments and WhatsApp only, EGP, no gateway, no public registration, no plan prices on public pages, Egypt clock, and additive-only migration.

## Completed / implemented

### Frontend

- Public site: Home, About, Services, Programs, Transformations, Testimonials, Pricing, Contact, Login, Not Found.
- EN/AR i18n with `shihab-language` persistence, English default LTR, Arabic RTL.
- Coach shell, Overview, Contact Inbox, Client Management.
- Coach Phase 2: plans, subscriptions, payments, summary cards, filters, CSV export, WhatsApp actions, and client profile subscription section.
- Coach subscription edit form: plan, custom plan name, dates, agreed price, notes, status, local validation, and field errors from `ApiError.payload.errors`.
- Client portal: dashboard, editable profile, change password, subscription page.
- Client Phase 2 subscription view: current plan, dates, days remaining, price, paid, balance, status, payment status, history, and WhatsApp contact.
- Phase 2 translations live in the `phase2` namespace; both `en.ts` and `ar.ts` contain real text and `namespaces.ts` includes `phase2`.

### Backend

- ASP.NET Core .NET 10 layered API with health endpoint.
- Contact messages, JWT auth/login/refresh/logout/me, role policies, DB-backed active-user check on token validation, and rate limiting.
- Coach client-management endpoints.
- Phase 1 client profile and password-policy endpoints.
- Phase 2 entities, services, controllers, Egypt clock, DTOs, CSV export, and client view.
- Additive migration `20261221080410_Phase2SubscriptionsAndPayments`.
- Idempotent SQL scripts: `backend/migrations-sql/phase2.sql` and `backend/migrations-sql/phase2_console.sql`.

### Verification evidence

- `dotnet build backend/ShihabShaaban.slnx -c Release --nologo`: `0 Error(s)`, `20 Warning(s)` (existing NuGet advisories).
- `dotnet test backend/ShihabShaaban.slnx -c Release --nologo`: `Failed: 0, Passed: 58, Skipped: 0, Total: 58`.
- `npm run typecheck`, `npm run lint`, `npm run build`: PASS. Build keeps the pre-existing chunk-size warning.
- `e2e/phase2.spec.ts`: `2 passed` (lifecycle/auth/isolation + Arabic/RTL smoke).
- `e2e/phase1.spec.ts`: `4 passed`.
- `e2e/task17.spec.ts`: `6 passed`.
- Real local status matrix: coach endpoints `401`/`403`, client subscription endpoint `401`/`403`, health `200`.
- Client view contains no coach notes, no voided payments, no void reasons, and no plan catalog.
- LocalDB migration history includes Phase 2; no model or migration was changed in this follow-up.
- Operator doc `docs/PRODUCTION_MIGRATIONS.md` is clean of old hosting identifiers and contains no production credentials.

## Partially completed / placeholder

- Transformation and testimonial content is intentionally empty until the coach provides real approved material.
- Pricing page remains structured without prices by design.
- Hero video CTA remains nonfunctional because no real video URL is configured.
- `recharts` and `dnd-kit` are installed but not used for substantive features.

## Pending / not implemented

- Workout management.
- Nutrition management.
- Progress tracking, check-ins, measurements, and water backend.
- File upload/media storage.
- Self-service forgotten-password email flow; coach reset is the supported path.
- Public registration (intentionally disabled).
- Payment gateway (intentionally excluded).
- HttpOnly secure refresh-cookie migration.
- Real transformation/testimonial content.

## Known limitations / caveats

- Auth tokens remain in browser `localStorage` for the current SPA flow.
- Login is rate-limited at 10 attempts per 10 minutes per IP; the in-memory counter resets on API restart.
- CORS fallback allows only `https://localhost` when no origins are configured.
- Dev seeder is development-only and does not reset existing passwords.
- 20 NuGet advisories remain unresolved; they are warnings, not test failures.
- Frontend build emits the pre-existing >500 kB chunk warning.
- Vite emits non-blocking `EBUSY` warnings for Visual Studio index files.
- No frontend unit/component test framework and no separate backend integration-test project.
- E2E depends on the local API, LocalDB, development secrets, and the approved temp env helper.
- The worktree is dirty/uncommitted; no commit or push was made.

## Production handoff status

Production steps are **not verified** and were not attempted. The required order is:

1. Take a full database backup.
2. Apply `backend/migrations-sql/phase2_console.sql` first and verify the SELECT checks and migration history.
3. Publish and verify the backend.
4. Publish and verify the frontend last.
5. Roll back in reverse order using the backup/previous artifacts if any check fails.

No production command, deployment, config file, or database was accessed in this pass.

## Final note

Phase 2 is locally ready with honest evidence: 58/58 unit tests and 12/12 E2E tests across Phase 2, Phase 1, and Task 17. The remaining risk is deployment verification, dependency advisories, and the pre-existing bundle-size warning. Nothing was committed or pushed.
