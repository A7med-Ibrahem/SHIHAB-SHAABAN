# Testing and QA

## Evidence sources
- Task reports: `docs/reports/TASK_06A_IMPLEMENTATION_REPORT.md`, `TASK_07_IMPLEMENTATION_REPORT.md`, `TASK_08_IMPLEMENTATION_REPORT.md`, `TASKS_09_12_IMPLEMENTATION_REPORT.md`.
- Browser QA evidence: `docs/reports/tasks-09-12-evidence/README.md`, `qa-results.json`, `screenshots/`, `qa-harness.cjs`.
- Backend unit tests: `backend/tests/ShihabShaaban.UnitTests/*`.
- Playwright E2E: `e2e/task17.spec.ts`, `e2e/phase1.spec.ts` (written, not executed in this environment), `playwright.config.ts`, `test-results/.last-run.json`.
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
Current total after Phase 1: 36 tests. The list below is the historical 10-test inventory recorded before later additions; Phase 1 added `backend/tests/ShihabShaaban.UnitTests/Phase1ServiceTests.cs`.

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

## Phase 1 Client Foundation Verification Addendum (2026-12-20)

| Area | Command / check | Result | Notes |
|---|---|---|---|
| Frontend types | `npm run typecheck` | PASS | No errors. |
| Frontend lint | `npm run lint` | PASS | No errors/warnings after the contact-inbox prefill effect was deferred with `queueMicrotask`. |
| Frontend production build | `npm run build` | PASS | Only the pre-existing 500 kB chunk-size warning. |
| Backend build | `dotnet build backend/ShihabShaaban.slnx -c Release --no-restore` | PASS | 0 errors; 8 warnings, all existing NuGet advisories. |
| Backend unit tests | `dotnet test backend/ShihabShaaban.slnx -c Release --no-restore` | PASS | `Failed: 0, Passed: 36, Skipped: 0, Total: 36`. |
| Migration script generation | `dotnet ef migrations script --idempotent --project backend/src/ShihabShaaban.Infrastructure --startup-project backend/src/ShihabShaaban.API -o backend/migrations-sql/phase1.sql` | PASS | Generated `backend/migrations-sql/phase1.sql`; reviewed as guarded, idempotent, ADD-only, and secret-free. |
| Fresh LocalDB migration | Apply idempotent script to a new `ShihabShaabanDb` | PASS | SELECT checks returned `1 10 10 5 1`. |
| Upgrade with existing data | Apply script to a DB already containing rows | PASS | SELECT checks returned `1 1 1 1 1 5`; existing data preserved. |
| Idempotency rerun | Re-run the same SQL script | PASS | Clean; no duplicate columns/constraints and no errors. |
| E2E discovery | `npx playwright test e2e/phase1.spec.ts --list` | PASS | `Total: 2 tests in 1 file`; spec loads/lists tests, but this does **not** imply execution. |

### Phase 1 E2E coverage written (`e2e/phase1.spec.ts`)
- Client edits all extended profile fields; response never contains `coachNotes`.
- Authenticated password change: old password becomes 401, new password works, `mustChangePassword` is `false`.
- Duplicate email create returns a visible 409 validation message in the coach form.
- Coach reset shows a one-time password, copy writes the same value to clipboard, and the WhatsApp link does not contain the password.
- Reset sets `mustChangePassword = true` and revokes an existing refresh token.
- `MustChangePasswordGuard` forces `/change-password` and clears after a successful change.
- Contact-message conversion only prefills name/email/phone; no account is created.

### Phase 1 E2E execution status
- **NOT RUN in this environment.** `http://localhost:5180/api/v1/health` was unavailable, and `E2E_API_BASE_URL`, `E2E_COACH_EMAIL`, and `E2E_COACH_PASSWORD` were missing.
- The spec refuses any non-local `E2E_API_BASE_URL`, so it must never be pointed at the production API.
- Run it only with the local backend, LocalDB, and development secrets available as described in `backend/README.md`.
