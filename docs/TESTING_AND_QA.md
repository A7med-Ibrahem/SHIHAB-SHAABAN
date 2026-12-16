# Testing and QA

## Evidence sources
- Task reports: `docs/reports/TASK_06A_IMPLEMENTATION_REPORT.md`, `TASK_07_IMPLEMENTATION_REPORT.md`, `TASK_08_IMPLEMENTATION_REPORT.md`, `TASKS_09_12_IMPLEMENTATION_REPORT.md`.
- Browser QA evidence: `docs/reports/tasks-09-12-evidence/README.md`, `qa-results.json`, `screenshots/`, `qa-harness.cjs`.
- Backend unit tests: `backend/tests/ShihabShaaban.UnitTests/*`.
- Playwright E2E: `e2e/task17.spec.ts`, `playwright.config.ts`, `test-results/.last-run.json`.
- Task 17/17.1 verification summary: conversation checkpoint.

## Automated / command verification (reported)

| Area | Command / check | Result | Evidence |
|---|---|---|---|
| Frontend TS/build (Task 06A) | `npm run typecheck`, `npm run lint`, `npm run build` | Pass | Task 06A report (2026-11-24) |
| Frontend TS/build (Task 07) | `npm run typecheck`, `npm run lint`, `npm run build` | Pass | Task 07 report |
| Frontend TS/build (Task 08) | `npm run typecheck`, `npm run lint`, `npm run build` | Pass; dist confirmed `/about` | Task 08 report |
| Frontend TS/build (Tasks 09-12) | `npm run typecheck`, `npm run lint`, `npm run build` | Pass | Tasks 09-12 report |
| Frontend (Task 17/17.1) | `npm run typecheck`, `npm run lint`, `npm run build` | Pass | Task 17/17.1 checkpoint |
| Backend build (Task 17/17.1) | `dotnet build` | 0 errors, 20 warnings (NuGet advisories) | Checkpoint |
| Backend unit tests (Task 17.1) | `dotnet test --no-build` | 10/10 pass | Checkpoint; tests exist in code |
| Playwright E2E (Task 17/17.1) | `npm run test:e2e` / suite result | 6/6 pass | Checkpoint + `test-results/.last-run.json` (`status":"passed"`, 2026-12-14 18:08:58 local artifact) |
| Smoke/API checks (Task 17) | smoke script/manual checks | 15/15 pass | Checkpoint |
| npm audit (Task 17) | `npm audit` | 0 vulnerabilities after patching `cross-spawn` and `minimatch` | Checkpoint / README |

## Unit test inventory (backend)
Total: 10 tests.

### `AuthAndContactTests.cs` (7)
- `PasswordHasherServiceTests.Hash_And_Verify_RoundTrip`
- `JwtTokenServiceTests.GenerateAccessToken_Returns_Token_And_Hash_Is_Deterministic`
- `ContactMessageServiceTests.CreateAsync_Trims_And_Normalizes_And_Sets_New_Status`
- `ContactMessageServiceTests.UpdateStatusAsync_Rejects_Invalid_Status`
- `ContactMessageServiceTests.UpdateStatusAsync_Updates_Status_When_Valid`
- `ContactMessageServiceTests.GetAsync_Filters_By_Status_And_Search`
- `ContactMessageServiceTests.GetSummaryAsync_Returns_Status_Counts`

### `DevelopmentAccountSeederTests.cs` (3)
- `SeedAsync_CreatesBothAccounts_WithHashedPasswords_AndMinimalClientProfile`
- `SeedAsync_IsIdempotent_AndNeverResetsExistingPasswords`
- `SeedAsync_OutsideDevelopment_CreatesNoAccounts`

## E2E coverage (`e2e/task17.spec.ts`)
- Public contact submission appears in coach inbox and status persists after reload.
- Coach login redirects to protected dashboard.
- Unauthenticated coach API access returns 401; client-role access (forged JWT + real seeded client token) returns 403 for coach inbox endpoints.
- Expired access token refreshes once and request retries; invalid refresh token forces logout.
- Logout revokes session and returns to login.
- English/RTL labels and responsive layouts (390/768/1024/1440) show no horizontal overflow; mobile nav/desktop aside behavior checked.

## Browser QA (Tasks 09–12 evidence)
Harness: Chrome DevTools Protocol via `docs/reports/tasks-09-12-evidence/qa-harness.cjs` (local harness; not a package dependency).

| Check | Result |
|---|---|
| Viewports | 360x780, 390x844, 768x1024, 1024x900, 1440x900 (touch emulation where noted) |
| Captures | 58 page captures + preview/language-switch evidence (61 PNG total) |
| Horizontal overflow | 0 failures |
| Untranslated key leakage | 0 |
| Missing title/description/h1 | 0 |
| Console/uncaught/network/HTTP>=400 errors | 0 |
| EN LTR / AR RTL document direction | Correct on every checked page |
| Transformation/testimonial empty states | Present in EN/AR across viewports |
| Home/About regressions | No overflow/metadata/error findings |
| Dev preview interactions | Slider drag/keyboard/touch, gallery drag/arrow/touch swipe, consent/draft filtering verified |
| Language switch (`/pricing`) | EN->AR->EN changed lang/dir/title, persisted `shihab-language=ar`, no reload |

## Manual/live API checks (Task 17.1 checkpoint)
- Migrations up to date (no new migration).
- Seeder run twice: first created dev accounts, second skipped without password reset/duplicates.
- DB: 3 users total (legacy coach + 2 dev accounts), 1 `ClientProfile` for `client@shihab.local`, 0 `ContactMessages`.
- Login both accounts: 200.
- `GET /api/v1/auth/me`: 200 with correct roles.
- Coach inbox list/summary: 200 for coach, 403 for client.
- Logout both: 204; refresh after logout: 401.

## Known quality gaps / caveats
- No backend integration-test project; E2E covers selected real flows.
- No frontend unit/component test framework configured (no Vitest/Jest scripts).
- Playwright evidence is a local `.last-run.json` artifact; no retained trace/report beyond that file.
- E2E depends on running backend, LocalDB, dev secrets, and `sqlcmd` teardown availability.
- Some older task reports (06A/06B/06C/07/05 UI) note manual browser QA not fully executed in that environment; Tasks 09-12 has explicit browser QA evidence.
- Build warning: main JS chunk ~602 kB minified / ~161 kB gzip (Tasks 09-12 report).
- Unresolved NuGet advisories remain (not test failures). 

## Recommended pre-release verification for future tasks
```bash
# Frontend
npm run typecheck
npm run lint
npm run build

# Backend
cd backend
dotnet build
dotnet test

# E2E (requires backend running on 5180 and E2E_* secrets)
# from repo root
npm run test:e2e
```

## Client Management Verification Addendum (2026-12-16)
- Frontend: `npm run typecheck` PASS; `npm run lint` PASS; `npm run build` PASS (pre-existing chunk-size warning).
- Backend: `dotnet build backend/ShihabShaaban.slnx` PASS (0 errors; existing NuGet advisories only). `dotnet test backend/ShihabShaaban.slnx` PASS (16/16).
- Local API verification (running backend http://localhost:5180): coach login PASS; client login PASS; client GET /api/v1/coach/clients blocked 403; coach list/create/update/deactivate/reactivate PASS; created client login PASS; deactivated client login blocked 401; duplicate email blocked 409.
- No new Playwright spec added for client management in this pass.
