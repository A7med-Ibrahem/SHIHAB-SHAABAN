# Testing and QA

Snapshot: 2026-12-24 (Phase 3 M5 + Starter Library S1–S5). All commands below were executed locally only. No production database, host, config, or deployment was accessed.

## Current verification results (REAL output)

| Area | Command / check | Result |
|---|---|---|
| Backend build | `dotnet build backend/ShihabShaaban.slnx -c Release --nologo` | `Build succeeded. 0 Error(s), 21 Warning(s)` (existing NuGet advisories + one pre-existing CS0105) |
| Backend unit tests | `dotnet test backend/ShihabShaaban.slnx -c Release --nologo` | `Passed! - Failed: 0, Passed: 146, Skipped: 0, Total: 146` |
| Starter pack validation | `npm run validate:starter-pack` | `PASS: 37 exercises, 2 templates, 37 verified watch links, 0 search links` |
| Frontend types | `npm run typecheck` | PASS |
| Frontend lint | `npm run lint` | PASS |
| Frontend build | `npm run build` | PASS (pre-existing >500 kB chunk warning remains) |
| Phase 3 E2E | `npx playwright test e2e/phase3.spec.ts` | `4 passed` |
| Phase 1 E2E | `npx playwright test e2e/phase1.spec.ts` | `4 passed` |
| Phase 2 E2E | `npx playwright test e2e/phase2.spec.ts` | `2 passed` |
| Task 17 E2E | `npx playwright test e2e/task17.spec.ts` | `6 passed` |

Total Playwright: **16/16 passed** (4 phase3 + 4 phase1 + 2 phase2 + 6 task17). Final combined run of all four specs: `16 passed (1.5m)`; Phase 1/2/Task 17 were also re-run separately: `12 passed (57.6s)`. All four specs use `E2E_API_BASE_URL=http://localhost:5180` and local-only guards that refuse any non-local API URL.

Playwright was invoked through the approved local helper `C:\Users\AIA\AppData\Local\Temp\opencode\with-e2e-env.ps1` (outside the repo; secrets never copied into the repo). Vite is started by `playwright.config.ts` with `VITE_API_BASE_URL` set to the local API.

## Proven root cause of the browser login flake (M1)

It was **not** a browser/network hang and **not** a CORS/Vite proxy issue. It was the in-memory fixed-window rate limiter sharing one partition across all localhost E2E runs:

- (a) `Program.cs` defines `auth-login` (`PermitLimit = 10`, `Window = 10 min`, `QueueLimit = 0`) and `auth-refresh` (`30 / 10 min`), partitioned by `context.Connection.RemoteIpAddress?.ToString() ?? "unknown"` with `RateLimitPartition.GetFixedWindowLimiter`. Every browser E2E run from `localhost` hits the same loopback IP (`::1`/`127.0.0.1`), so repeated specs and reruns consumed one shared counter. Traces showed `POST http://localhost:5180/api/v1/auth/login -> 429` and `POST http://localhost:5180/api/v1/auth/refresh -> 429`, while a direct PowerShell login from the same machine also hit that same in-memory counter once exhausted.
- (b) CORS preflight (`OPTIONS`) from `http://localhost:5173` was checked and is allowed by `Cors:AllowedOrigins` in Development (`http://localhost:5173`, `https://localhost:5173`). There is no difference in rate-limit partitioning between `localhost` and `127.0.0.1` for the loopback address reported by Kestrel; both resolve to the same loopback partition in the observed traces.
- (c) `playwright.config.ts` uses `baseURL: 'http://localhost:5173'` and starts Vite with `VITE_API_BASE_URL` from `E2E_API_BASE_URL`/`VITE_API_BASE_URL` (local `http://localhost:5180`). `src/lib/api/client.ts` calls the API directly by absolute URL; **there is no Vite `/api` proxy**, so Vite is not in the login request path.
- (d) There is no `UseForwardedHeaders` IP spoofing; the partition key is simply `HttpContext.Connection.RemoteIpAddress`. All local tests therefore share one IP partition.
- (e) No leftover API/Vite process or locked port caused the hang: `Get-NetTCPConnection -State Listen -LocalPort 5173,5180` and `Get-CimInstance Win32_Process` showed a single API process listening on `5180`, and `curl http://127.0.0.1:5180/api/v1/health` returned `200` while the browser flow was failing with `429`.

### Secondary auth issue found while tracing
Refresh-token rotation is single-use with reuse detection that revokes all active tokens for the user (`AuthService.RefreshAsync`). In `e2e/phase3.spec.ts`, calling `page.reload()` while a refresh request was still in flight aborted the request before the rotated token was stored in `localStorage`, so the next refresh used the revoked token and got `401` → forced logout to `/login`. Fixed in the spec by `await page.waitForLoadState('networkidle')` before reloads and navigation between roles. No assertion was weakened.

### Product + E2E fix
- `backend/src/ShihabShaaban.API/Program.cs`: Development-only headroom `auth-login = 200` and `auth-refresh = 600` per 10-minute window; **Production keeps strict 10 and 30**. No other rate limiter was changed.
- `e2e/phase3.spec.ts`: local-only guard, clear auth keys before switching roles, wait for network idle before reload/navigation, `.last()` for duplicate toast nodes, dialog-scoped confirm buttons, and `getByRole('searchbox', { name: 'Search', exact: true })` for the shared search input.
- Deterministic reproduction: run `e2e/phase3.spec.ts` repeatedly on an unchanged local API under the old `10/10` policy — `429` appears as soon as the shared loopback window is exhausted; restarting the API clears the in-memory counter.

## Backend unit test inventory (146 tests)

Phase 3-specific suites: `Phase3WorkoutRulesTests.cs` (weekday mapping, video URL validation, DTO contract), `Phase3WorkoutServiceTests.cs` (12), `Phase3DtoContractTests.cs`, `Phase3AuthorizationMatrixTests.cs` (all 28 endpoints via reflection), `Phase3SqlConstraintTests.cs` (real LocalDB filtered unique index for one active plan), `Phase3IsolationTests.cs` (15/15 live-equivalent isolation rules). Earlier suites remain in place: `AuthAndContactTests.cs`, `DevelopmentAccountSeederTests.cs`, `Phase1ServiceTests.cs`, client-management tests, `AuthAndBootstrapHardeningTests.cs`, `Phase2*Tests.cs`.

Authorization matrix tests (all PASS in the 146): `Phase3Controllers_HaveExpectedRoleAuthorizeAttributes`, `Phase3Endpoints_AreAllAuthorized_AndNoAllowAnonymous`, `Phase3EndpointMatrix_IsExplicitAndComplete`, `NoAnonymousControllerEndpoint_ExposesPhase3WorkoutData`, `ClientB_CannotReadClientA_PlanTodaySessionsHistoryOrProgress`, `ClientPayloads_NeverContainCoachNotes_OrCoachOnlyFields`.

## E2E coverage

### `e2e/phase3.spec.ts` — 4 passed (Starter Library S1–S4 + Phase 3 M3/M4/M5)
1. **S2/S3/S4:** starter pack preview (37 exercises, 2 templates, 37 verified video links, 0 search links), import on clean local DB → 37 created + 2 created, second import → 0 created all skipped (idempotent), open template in builder → days/exercises/video links present, assign to test client with weekdays, client 390x844 phone viewport → external video link with `target="_blank"`, `rel` containing `noopener` and `noreferrer`, no `iframe`, plus Arabic/RTL smoke and library form checks.
2. **S1/M3:** builder inline «Can't find it? Create exercise» with video link, per-row «Edit video link» dialog showing global-impact warning and server field error for `javascript:` URL, template save with reorder persisted after reload, coach client-profile external video links.
3. **M4/M5:** client 390x844 sees only own plan (no coach note text in page or network responses), start session, enter sets with autosave (per-set saved state, no premature "Saved" on empty rows, no duplicate rows), edit a set, complete session, history + lazy chart/empty state, coach sees log and progression chart, plan edit removing a logged exercise keeps history readable, client blocked from coach pages, Arabic/RTL with no horizontal overflow / no `phase3:` keys / no mojibake, deep links and refresh.
4. **M5:** authorization matrix, video URL validation (`javascript:` rejected), second client cannot read first client's data (direct API calls return `403`/`404`).

### `e2e/phase2.spec.ts` — 2 passed
Full local subscription/payment lifecycle + authorization matrix and client isolation; Arabic/RTL smoke.

### `e2e/phase1.spec.ts` — 4 passed
All-field client create, forced change-password flow, all-field client edit without coach-note leak, contact-message prefill without account creation.

### `e2e/task17.spec.ts` — 6 passed
Public contact → coach inbox, coach login redirect, unauthenticated/client API denial, refresh rotation + invalid refresh logout, logout revocation, EN/RTL labels and responsive layouts.

Earlier bug fixes are preserved: the handcrafted client token in test D uses the real seeded client id so it tests authorization (`403`) rather than user existence (`401`).

## Bundle size (route-level code splitting, M3)

Before route splitting: `dist/assets/index-CuHksmNl.js` **1,014.73 kB** (gzip **254.32 kB**).
After route splitting (final build): `dist/assets/index-BAa3OLQ1.js` **640.69 kB** (gzip **169.30 kB**) — about **-374 kB (-36.9%) raw / -85 kB (-33.5%) gzip**.
Other chunks: `WorkoutProgressionChart-Dx0O9b1O.js` 421.70 kB (gzip 118.85 kB, lazy), `ppl-vLnSyssv.js` 43.67 kB (gzip 8.44 kB, lazy), `CoachWorkoutBuilderPage` 67.87 kB, `CoachClientProfilePage` 54.24 kB, `ui-CPjVrthQ.js` 85.60 kB. `dist/assets/index-KBXynSF_.css` 78.10 kB (gzip 12.67 kB). The pre-existing >500 kB warning remains due to the lazy recharts chunk. No public route behavior, path, guard, or i18n namespace loading changed; all four Playwright specs pass.

## Real local HTTP status matrix (Phase 3)

All **28 Phase 3 routes** (20 `CoachOnly`, 8 `ClientOnly`) enumerated from `GET /swagger/v1/swagger.json` and called without a token on the local Development API: **28/28 returned `401`**. `GET /api/v1/health` returned `200`. `Phase3AuthorizationMatrixTests` + `Phase3IsolationTests` cover the rest of the matrix (wrong role `403`, correct role `200`/`201`, client B isolation, coach read-only on set logs).

## SQL and migration verification

- `backend/migrations-sql/phase3_console.sql`: `GO = 0`, `SET XACT_ABORT ON;` ×1, `BEGIN TRANSACTION;` ×1 + `COMMIT;` ×1, idempotency guard `IF NOT EXISTS (SELECT * FROM [__EFMigrationsHistory] WHERE [MigrationId] = N'20261222070159_Phase3WorkoutLibraryAndPlans')`, 9 new tables, 3 `ON DELETE CASCADE`, 10 `ON DELETE NO ACTION`. Only the approved Phase 3 migration id appears.
- Verified on fresh LocalDB and Phase 1+2 LocalDB: 4 migrations, 9 new empty tables, idempotent rerun; user/profile counts unchanged.
- `docs/PRODUCTION_MIGRATIONS.md` contains no production credentials. `git status` shows no sensitive/temp files; `.gitignore` covers `appsettings.Production.json`, `.env*`, `*.local`, `*.pubxml.user`, `PublishProfiles/`, `phase*_prod.sql`.

## Known gaps / caveats

- Production verification is intentionally unverified; no production command was run.
- NuGet advisories remain (21 build warnings). They are not test failures.
- `npm run build` still emits the pre-existing chunk-size warning (lazy recharts chunk).
- Vite emits noisy `EBUSY` file-watcher warnings for Visual Studio index files; tests still pass.
- No frontend unit/component test framework is configured; backend has unit tests plus Playwright E2E.
- E2E depends on local API, LocalDB, development secrets, and the temp env helper.
- The worktree remains dirty/uncommitted; there was no commit or push.

## Local reproduction

```bash
npm run typecheck
npm run lint
npm run build
npm run validate:starter-pack
dotnet build backend/ShihabShaaban.slnx -c Release --nologo
dotnet test backend/ShihabShaaban.slnx -c Release --nologo
```

```powershell
& 'C:\Users\AIA\AppData\Local\Temp\opencode\with-e2e-env.ps1' npx playwright test e2e/phase3.spec.ts
& 'C:\Users\AIA\AppData\Local\Temp\opencode\with-e2e-env.ps1' npx playwright test e2e/phase1.spec.ts
& 'C:\Users\AIA\AppData\Local\Temp\opencode\with-e2e-env.ps1' npx playwright test e2e/phase2.spec.ts
& 'C:\Users\AIA\AppData\Local\Temp\opencode\with-e2e-env.ps1' npx playwright test e2e/task17.spec.ts
```

Start the local API in Development before running Playwright (`ASPNETCORE_ENVIRONMENT=Development`, `dotnet run --project backend/src/ShihabShaaban.API/ShihabShaaban.API.csproj --launch-profile http`) with `E2E_API_BASE_URL=http://localhost:5180`. The Development-only rate-limiter headroom avoids `429` across repeated local runs; Production remains strict.
