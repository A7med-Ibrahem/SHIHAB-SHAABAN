# Testing and QA

Snapshot: 2026-12-21 (Phase 2 follow-up QA). All commands below were executed locally only. No production database, host, config, or deployment was accessed.

## Current verification results

| Area | Command / check | Result |
|---|---|---|
| Backend build | `dotnet build backend/ShihabShaaban.slnx -c Release --nologo` | `0 Error(s)`, `20 Warning(s)`; all are existing NuGet advisories |
| Backend unit tests | `dotnet test backend/ShihabShaaban.slnx -c Release --nologo` | `Passed! - Failed: 0, Passed: 58, Skipped: 0, Total: 58` |
| Frontend types | `npm run typecheck` | PASS |
| Frontend lint | `npm run lint` | PASS |
| Frontend build | `npm run build` | PASS; only the pre-existing chunk-size warning |
| Phase 2 E2E | `npx playwright test e2e/phase2.spec.ts` | `2 passed` |
| Phase 1 E2E | `npx playwright test e2e/phase1.spec.ts` | `4 passed` |
| Task 17 E2E | `npx playwright test e2e/task17.spec.ts` | `6 passed` |

Playwright was invoked through the approved local helper `C:\Users\AIA\AppData\Local\Temp\opencode\with-e2e-env.ps1`. The API base was `http://localhost:5180`, and the backend was restarted before each spec to reset the in-memory login limiter. For `task17`, `E2E_JWT_KEY` was set from `backend/src/ShihabShaaban.API/appsettings.Development.json` without printing or committing the value.

## Backend unit test inventory

The suite grew from 36 tests at the Phase 1 checkpoint to 58 tests in this follow-up. Phase 2-related coverage includes:

- `Phase2SubscriptionServiceTests.cs` — repaired and extended service rules: overlap, derived expiry, pause/resume, renew, void idempotency, payment on cancelled subscription, plan snapshot, custom price, balance/payment status, and client-view filtering.
- `Phase2DtoAndCsvTests.cs` — DTO contracts, normalization, and CSV formula-injection neutralization.
- `Phase2AuthorizationMatrixTests.cs` — reflection-based policy checks for coach/client endpoints.
- `Phase2IsolationTests.cs` — client data isolation and no-leak assertions.

Earlier suites (`AuthAndContactTests.cs`, `DevelopmentAccountSeederTests.cs`, `Phase1ServiceTests.cs`, client-management tests, and bootstrap-hardening tests) remain in place.

## E2E coverage

### `e2e/phase2.spec.ts` — 2 passed

- Full local lifecycle: plan create, client create, subscription create/edit/renew/pause/resume/cancel, payment record/void, summary, CSV export, and client view.
- Authorization matrix and client isolation.
- Arabic/RTL smoke on coach subscriptions, coach payments, and client subscription. Headings are located with `level: 2` to avoid strict-mode duplicates.

### `e2e/phase1.spec.ts` — 4 passed

Phase 1 client-foundation regression set, executed after a clean backend restart. The earlier note saying this spec was "not run" is now obsolete.

### `e2e/task17.spec.ts` — 6 passed

- Public contact submission appears in the coach inbox and persists.
- Coach login redirects to the protected dashboard.
- Unauthenticated coach API access returns `401`; client-role access returns `403`.
- Expired access token refreshes once; invalid refresh forces logout.
- Logout revokes the session and returns to login.
- English/RTL labels and responsive layouts pass.

The handcrafted client token in test D previously used a non-existent subject. Because the API correctly rejects tokens whose subject is not an active DB user, it returned `401` instead of the intended `403`. The test now uses the real seeded client id from the local login response, so it tests authorization rather than user existence. No assertion was weakened or removed.

## Real local HTTP status matrix

| Request | Status |
|---|---|
| Coach endpoint without token | `401` |
| Coach endpoint with client JWT | `403` |
| `/api/v1/client/subscription` without token | `401` |
| `/api/v1/client/subscription` with coach JWT | `403` |
| `/api/v1/health` | `200` |
| Client subscription view | No coach notes, no voided payments, no void reasons, no plan catalog |

## SQL and migration verification

- `backend/migrations-sql/phase2.sql` is the EF idempotent script and contains one `GO` line.
- `backend/migrations-sql/phase2_console.sql` contains zero `GO` lines, includes `SET XACT_ABORT ON;`, and uses one transaction with an idempotency guard.
- LocalDB was upgraded successfully; its migration history includes the Phase 2 migration `20261221080410_Phase2SubscriptionsAndPayments`.
- No model or migration was changed in this follow-up. The Phase 2 migration belongs to the earlier uncommitted work.
- `docs/PRODUCTION_MIGRATIONS.md` was cleaned of old hosting identifiers and contains no production credentials.

## Known gaps / caveats

- Production verification is intentionally unverified; no production command was run.
- NuGet advisories remain (20 build warnings). They are not test failures.
- `npm run build` still emits the pre-existing chunk-size warning.
- Vite emits noisy `EBUSY` file-watcher warnings for Visual Studio index files; tests still pass.
- No frontend unit/component test framework is configured, and there is no separate backend integration-test project beyond unit tests plus Playwright E2E.
- E2E depends on local API, LocalDB, development secrets, and the temp env helper.
- The worktree remains dirty/uncommitted; there was no commit or push.

## Local reproduction

```bash
npm run typecheck
npm run lint
npm run build
dotnet build backend/ShihabShaaban.slnx -c Release --nologo
dotnet test backend/ShihabShaaban.slnx -c Release --nologo
```

```powershell
& 'C:\Users\AIA\AppData\Local\Temp\opencode\with-e2e-env.ps1' npx playwright test e2e/phase2.spec.ts
& 'C:\Users\AIA\AppData\Local\Temp\opencode\with-e2e-env.ps1' npx playwright test e2e/phase1.spec.ts
& 'C:\Users\AIA\AppData\Local\Temp\opencode\with-e2e-env.ps1' npx playwright test e2e/task17.spec.ts
```

Restart the local backend between specs if login returns `429`; the login limiter is 10 attempts per 10 minutes per IP and resets on process restart.
