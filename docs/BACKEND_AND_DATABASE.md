# Backend and Database

## Status
Backend foundation is **implemented**. Domain business modules beyond auth/contact/client-profile seed are **not implemented**.

## Backend projects
| Project | Path | Responsibility |
|---|---|---|
| API | `backend/src/ShihabShaaban.API` | Controllers, Program bootstrap, JWT/CORS/rate limiting/Swagger |
| Application | `backend/src/ShihabShaaban.Application` | DTOs, interfaces, common API error |
| Domain | `backend/src/ShihabShaaban.Domain` | Entities and enums |
| Infrastructure | `backend/src/ShihabShaaban.Infrastructure` | EF Core, SQL Server, auth/services/seeder/DI |
| Unit tests | `backend/tests/ShihabShaaban.UnitTests` | xUnit tests |

## API endpoints (actual)
| Method | Route | Auth | Rate limit | Purpose |
|---|---|---|---|---|
| GET | `/api/v1/health` | Anonymous | None | Health check (`status`, `timestampUtc`, `version`, `buildTimeUtc`) 
| GET | `/api/v1/health/db` | Anonymous | None | DB connectivity check (`connected`/`unreachable`/`error`, no secrets)  |
| POST | `/api/v1/contact-messages` | Anonymous | `contact-submit` 5/10min/IP | Create contact message |
| GET | `/api/v1/contact-messages` | `CoachOnly` | None | Paged/filter/search/sort inbox list |
| GET | `/api/v1/contact-messages/summary` | `CoachOnly` | None | Status counts |
| GET | `/api/v1/contact-messages/{id}` | `CoachOnly` | None | Message detail |
| PATCH | `/api/v1/contact-messages/{id}/status` | `CoachOnly` | None | Update message status |
| POST | `/api/v1/auth/login` | Anonymous | `auth-login` 10/10min/IP | Login, returns access+refresh tokens |
| POST | `/api/v1/auth/refresh` | Anonymous | None | Refresh token rotation |
| POST | `/api/v1/auth/logout` | Anonymous | None | Revoke refresh token (idempotent 204) |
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
- Client management endpoints/CRUD.
- Workout entities/endpoints.
- Nutrition entities/endpoints.
- Progress tracking/check-in/water endpoints.
- File upload/storage endpoints.
- Subscriptions/payments backend.
- Public registration endpoint (intentionally absent).

## Security/caveats
- No secrets/password hashes exposed by DTO responses.
- Login generic error prevents user enumeration.
- Refresh tokens in JSON body (not HttpOnly cookie) â€” SPA tradeoff.
- No refresh/logout rate limit; login and contact-submit are rate-limited.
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
- Profile completion rule (explicit): 5 fields â€” full name, email, phone number, date of birth, gender. Percentage = completed / 5; core identity fields are full name + email. Optional/private coach notes are excluded.
- Workout/nutrition/progress systems do not exist yet; dashboard response intentionally has no invented values. Frontend shows honest empty states and keeps sections ready for future tasks.
- Authorization verified live: Client -> `/api/v1/coach/clients` = 403; Coach -> `/api/v1/client/dashboard` = 403; unauthenticated -> `/api/v1/client/dashboard` = 401; Client -> own dashboard = 200.

