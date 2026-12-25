# Backend and Database

## Status
Backend foundation is **implemented**. Auth, contact, client management/dashboard, client foundation (Phase 1), subscriptions/manual payments (Phase 2), and internal workout library/templates/plans/logs (Phase 3, M1–M5) are implemented and locally verified. The Starter Library (S1–S4) uses the existing coach exercise/template APIs with an explicit coach-triggered import; no backend or schema change was needed. Nutrition, progress check-in/water, file upload/storage, and public registration are **not implemented**.

## Backend projects
| Project | Path | Responsibility |
|---|---|---|
| API | `backend/src/ShihabShaaban.API` | Controllers, Program bootstrap, JWT/CORS/rate limiting/Swagger |
| Application | `backend/src/ShihabShaaban.Application` | DTOs, interfaces, common API error |
| Domain | `backend/src/ShihabShaaban.Domain` | Entities and enums |
| Infrastructure | `backend/src/ShihabShaaban.Infrastructure` | EF Core, SQL Server, auth/services/seeder/DI |
| Unit tests | `backend/tests/ShihabShaaban.UnitTests` | xUnit tests |

## API endpoints (base; see Phase 1/2/3 addenda below for later endpoints)
| Method | Route | Auth | Rate limit | Purpose |
|---|---|---|---|---|
| GET | `/api/v1/health` | Anonymous | None | Health check (`status`, `timestampUtc`, `version`, `buildTimeUtc`) 
| GET | `/api/v1/health/db` | Anonymous | None | DB connectivity check (`connected`/`unreachable`/`error`, no secrets)  |
| POST | `/api/v1/contact-messages` | Anonymous | `contact-submit` 5/10min/IP | Create contact message |
| GET | `/api/v1/contact-messages` | `CoachOnly` | None | Paged/filter/search/sort inbox list |
| GET | `/api/v1/contact-messages/summary` | `CoachOnly` | None | Status counts |
| GET | `/api/v1/contact-messages/{id}` | `CoachOnly` | None | Message detail |
| PATCH | `/api/v1/contact-messages/{id}/status` | `CoachOnly` | None | Update message status |
| POST | `/api/v1/auth/login` | Anonymous | `auth-login` 10/10min/IP (200 in Development for repeated E2E runs) | Login, returns access+refresh tokens |
| POST | `/api/v1/auth/refresh` | Anonymous | `auth-refresh` 30/10min/IP (600 in Development) | Refresh token rotation |
| POST | `/api/v1/auth/logout` | Anonymous | `auth-logout` 30/10min/IP | Revoke refresh token (idempotent 204) |
| POST | `/api/v1/auth/change-password` | Authenticated | `auth-change-password` 10/10min/IP | Change own password, clears `MustChangePassword` (204) |
| GET | `/api/v1/auth/me` | Authenticated | None | Current user profile |

## Request/response contracts (key)
- `LoginRequest`: `{ email, password }`
- `AuthResponse`: `{ accessToken, accessTokenExpiresAtUtc, user, refreshToken }`
- `AuthUserDto`: `{ id, fullName, email, role, isActive }`
- `CreateContactMessageRequest`: `{ fullName, email, phoneNumber?, subject, message }`
- Contact list query: `status`, `search`, `sort=newest|oldest`, `page`, `pageSize` (max 100)
- Paged result: `{ items, page, pageSize, totalCount, totalPages }`
- Summary: `{ total, new, read, replied, archived }`
- Status update: `{ status: "New"|"Read"|"Replied"|"Archived" }`

## Authentication & authorization
- JWT bearer tokens signed with symmetric key (`Jwt:SigningKey`).
- Access token claims include `sub`, email, nameidentifier, name, role, `jti`.
- Clock skew: 30 seconds.
- Policies: `CoachOnly` (`RequireRole("Coach")`), `ClientOnly` (`RequireRole("Client")`).
- Password hashing: ASP.NET Core `PasswordHasher<User>`.
- Refresh tokens: random 64-byte value returned to client; only SHA-256 hash stored.
- Refresh rotation: old token revoked (`rotated`, replaced-by hash stored); reuse of revoked token revokes all active user tokens (`refresh_token_reuse_detected`).
- Logout: revokes presented token if active; returns 204 even when missing.

## Database

### Provider/config
- EF Core SQL Server (`UseSqlServer`).
- Dev connection string (default in `appsettings.Development.json`): `Server=(localdb)\MSSQLLocalDB;Database=ShihabShaabanDb;Trusted_Connection=True;TrustServerCertificate=True;MultipleActiveResultSets=true`
- Required config: `ConnectionStrings:DefaultConnection`.

### Entities
| Entity | Key fields | Notes |
|---|---|---|
| `User` | `Id`, `FullName`, `Email`, `NormalizedEmail`, `PasswordHash`, `Role`, `IsActive`, `CreatedAtUtc`, `UpdatedAtUtc`, `LastLoginAtUtc?` | Unique normalized email; role stored as string. |
| `ClientProfile` | `Id`, `UserId`, `PhoneNumber?`, `DateOfBirth?`, `Gender?`, `CoachNotes?`, timestamps | One-to-one with User; unique `UserId`; FK restrict delete. |
| `ContactMessage` | `Id`, `FullName`, `Email`, `PhoneNumber?`, `Subject`, `Message`, `Status`, timestamps | Public submission source; status stored as string. |
| `RefreshToken` | `Id`, `UserId`, `TokenHash`, `IssuedAtUtc`, `ExpiresAtUtc`, `RevokedAtUtc?`, `ReplacedByTokenHash?`, `RevocationReason?` | Unique token hash; cascade delete with user. |

### Enums
- `UserRole`: `Coach=1`, `Client=2`
- `ContactMessageStatus`: `New=1`, `Read=2`, `Replied=3`, `Archived=4`

### Relationships / indexes
- User 1..1 ClientProfile (`ClientProfile.UserId` unique, restrict).
- User 1..many RefreshTokens (cascade).
- Indexes: `Users.NormalizedEmail` unique, `Users.Role`; `ClientProfiles.UserId` unique; `ContactMessages.Status`, `ContactMessages.CreatedAtUtc`; `RefreshTokens.TokenHash` unique, `RefreshTokens.UserId`, `RefreshTokens.ExpiresAtUtc`.

### Migration
- Single migration: `backend/src/ShihabShaaban.Infrastructure/Data/Migrations/20261214140425_InitialCreate.cs` (+ Designer + Snapshot).
- Applies schema for Users, ClientProfiles, ContactMessages, RefreshTokens.

## Development seeder (Task 17.1)
- Class: `backend/src/ShihabShaaban.Infrastructure/Data/DevelopmentAccountSeeder.cs`.
- Runs only when `app.Environment.IsDevelopment()` and startup seeding path is triggered (`--migrate` or `Database:AutoMigrateOnStartup=true`).
- Config keys: `DevelopmentAccounts:Coach|Client:{Email,Password,FullName}`.
- Behavior:
  - No-op outside Development.
  - Skips when both accounts unconfigured.
  - Creates missing accounts with hashed passwords.
  - Creates minimal `ClientProfile` for client account when missing.
  - Existing users are not modified (password/role/active state not reset); role mismatch logs warning.
  - Idempotent by normalized email.

## Not implemented (future backend)
- Nutrition entities/endpoints.
- Progress tracking/check-in/water endpoints (workout set-log progress exists; general check-in/water does not).
- File upload/storage endpoints.
- Public registration endpoint (intentionally absent).
- Phase 3 frontend/UI is implemented (`docs/ROUTES_AND_PAGES.md`); only the items above remain unimplemented.

## Security/caveats
- No secrets/password hashes exposed by DTO responses.
- Login generic error prevents user enumeration.
- Refresh tokens in JSON body (not HttpOnly cookie) — SPA tradeoff.
- Fixed-window in-memory rate limiters partition by `Connection.RemoteIpAddress` (all localhost E2E runs share one partition). `auth-login` and `auth-refresh` have Development-only headroom; Production keeps strict 10 and 30 attempts per 10 minutes. See `docs/TESTING_AND_QA.md` for the proven root cause of the browser login flake.
- `DevelopmentAccounts` must come from user-secrets/env vars, never committed real passwords.
- NuGet advisories observed: `Microsoft.Extensions.Identity.Core` / transitive `System.Security.Cryptography.Pkcs` (review before production). 

## Local commands
```bash
cd backend
dotnet restore
dotnet build
dotnet ef database update --project src/ShihabShaaban.Infrastructure --startup-project src/ShihabShaaban.API
dotnet run --project src/ShihabShaaban.API --launch-profile http -- --migrate
dotnet run --project src/ShihabShaaban.API --launch-profile http
```

## Local frontend-backend API connection
- Frontend dev server: `http://localhost:5173` (`npm run dev`, Vite).
- Backend local dev (http profile): `http://localhost:5180` (`dotnet run --project src/ShihabShaaban.API --launch-profile http`).
- Frontend API routing: **direct API URL** (no Vite `/api` proxy). `src/lib/api/client.ts` uses `env.apiBaseUrl || window.location.origin`.
- Required frontend env var: `VITE_API_BASE_URL=http://localhost:5180` (set in local `.env`; see `.env.example`). Optional: `VITE_SITE_URL=http://localhost:5173`.
- Vite loads env vars at startup: **restart `npm run dev` after changing `.env` / `.env.local`**.
- Backend CORS (Development) allows `http://localhost:5173` and `https://localhost:5173` (`Cors:AllowedOrigins` in `appsettings.Development.json`).

## Stale artifact
- `backend/src/ShihabShaaban.API/ShihabShaaban.API.http` contains a default `/weatherforecast` request; not aligned with actual API.

## Client Management Addendum (2026-12-16)
- Added Coach-only client management API: `GET/POST /api/v1/coach/clients`, `GET/PUT /api/v1/coach/clients/{id}`, `PATCH /api/v1/coach/clients/{id}/status`.
- New files: `Application/DTOs/Clients/ClientDtos.cs`, `Application/Interfaces/IClientManagementService.cs`, `Infrastructure/Services/ClientManagementService.cs`, `API/Controllers/CoachClientsController.cs`, unit tests in `tests/ShihabShaaban.UnitTests/ClientManagementServiceTests.cs`.
- Reused existing `User` + `ClientProfile` entities and existing password hasher; no schema change/migration.
- Create flow: validates input, enforces unique normalized email, hashes temporary password, creates Client-role user + profile.
- Status flow: deactivation sets `IsActive=false` and revokes active refresh tokens (`account_deactivated`).
- Auth hardening: `Program.cs` JWT bearer `OnTokenValidated` rejects inactive/missing users via DB lookup.
- Security: no public registration; no password/hash/token fields returned in DTOs; CoachOnly policy enforced.

## Client Dashboard Addendum (Task 18, 2026-12-16)
- Added `GET /api/v1/client/dashboard` (`ClientOnly`) in `ClientDashboardController.cs`; client identity is read from JWT claims (`ClaimTypes.NameIdentifier`/`sub`), never from a client-supplied ID.
- DTOs: `ClientDashboardDto`, `ClientDashboardProfileDto`, `ClientProfileCompletionDto`, `ClientProfileCompletionItemDto` in `Application/DTOs/Clients/ClientDashboardDtos.cs`.
- Service: `IClientManagementService.GetDashboardAsync(Guid clientUserId, CancellationToken)` implemented in `ClientManagementService.cs`; reuses `User` + `ClientProfile` with `AsNoTracking`/`Include`. No schema/migration changes.
- Profile completion rule (explicit): 5 fields — full name, email, phone number, date of birth, gender. Percentage = completed / 5; core identity fields are full name + email. Optional/private coach notes are excluded.
- Workout/nutrition/progress systems do not exist yet; dashboard response intentionally has no invented values. Frontend shows honest empty states and keeps sections ready for future tasks.
- Authorization verified live: Client -> `/api/v1/coach/clients` = 403; Coach -> `/api/v1/client/dashboard` = 403; unauthenticated -> `/api/v1/client/dashboard` = 401; Client -> own dashboard = 200.

## Phase 2 Addendum — Subscriptions & Manual Payments (2026-12-21)
- Migration: `20261221080410_Phase2SubscriptionsAndPayments` (additive; 3 tables: `SubscriptionPlans`, `Subscriptions`, `Payments`).
- SQL: `backend/migrations-sql/phase2.sql` (EF idempotent) and `phase2_console.sql` (single transaction, `SET XACT_ABORT ON;`, no `GO`).
- Entities/services: `SubscriptionPlan`, `Subscription`, `Payment`, `IEgyptClock`/`EgyptClock`, `ISubscriptionService`/`SubscriptionService`.
- Coach endpoints (`CoachOnly`) cover plans, client subscriptions, payments, summary, CSV export; client endpoint `GET /api/v1/client/subscription` (`ClientOnly`) hides coach notes, cancelled payments, cancellation reasons, and plan catalog.
- Rules: no overlapping active/paused subscriptions, derived expiration, pause extension on resume, idempotent payment cancellation, CSV formula-injection protection, EGP only, no payment gateway.
- Report: `docs/reports/PHASE2_SUBSCRIPTIONS_PAYMENTS_REPORT.md`.

## Phase 3 Addendum — Workout Library / Templates / Plans / Logs (2026-12-22, backend + UI + M5)
- Migration: `20261222070159_Phase3WorkoutLibraryAndPlans` (additive on top of Phase 2; no other Phase 3 migration name is approved for deployment). SQL: `backend/migrations-sql/phase3.sql` (EF idempotent) and `phase3_console.sql` (`GO=0`, `SET XACT_ABORT ON;`, 1 transaction, 3 `ON DELETE CASCADE`, 10 `ON DELETE NO ACTION`).
- New entities: `Exercise`, `WorkoutTemplate`, `WorkoutTemplateDay`, `WorkoutTemplateDayExercise`, `ClientWorkoutPlan`, `ClientWorkoutDay`, `ClientWorkoutDayExercise`, `WorkoutSession`, `WorkoutSetLog`.
- Soft-removal: `ClientWorkoutDay` and `ClientWorkoutDayExercise` carry `IsRemoved`/`RemovedAtUtc`. Rows referenced by training history/logs are soft-removed; history-free rows are hard-deleted. Active-plan/copy/today views hide `IsRemoved` rows.
- FK delete behavior (verified from `sys.foreign_keys` on LocalDB): `CASCADE` only on `WorkoutTemplateDays -> WorkoutTemplates`, `WorkoutTemplateDayExercises -> WorkoutTemplateDays`, `WorkoutSetLogs -> WorkoutSessions`; all other Phase 3 FKs are `NO_ACTION` (including `ClientWorkoutDays -> ClientWorkoutPlans` and `ClientWorkoutDayExercises -> ClientWorkoutDays`).
- Rules: log edits blocked on archived plans/removed days; completed-session edits allowed only on the same Egypt day; one session per client/day/date; unique filtered index for one active plan per client; template edits applied in-place inside a transaction; bulk exercise add skips whitespace/duplicates and caps 100 non-empty submitted names.
- Endpoints: 28 internal endpoints, all protected by `CoachOnly` (20) or `ClientOnly` (8); no public/anonymous endpoint exposes exercises, templates, plans, sessions, or logs. Live 28/28 matrix: anonymous `401`, wrong role `403`, correct role `200`/`201`.
- Tests: `Phase3WorkoutRulesTests`, `Phase3WorkoutServiceTests` (12), `Phase3DtoContractTests`, `Phase3AuthorizationMatrixTests`, `Phase3SqlConstraintTests` (real LocalDB filtered unique index); full suite 146/146 PASS.
- UI/i18n, E2E, route-level code splitting, login-flake root cause, and Starter Library are documented in `docs/reports/PHASE3_WORKOUTS_REPORT.md`, `docs/TESTING_AND_QA.md`, and `docs/STARTER_LIBRARY.md`; deployment steps: `docs/PRODUCTION_MIGRATIONS.md`. Production untouched.

