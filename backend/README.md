# Backend — Shihab Shaaban API

ASP.NET Core Web API (.NET 10) for the Shihab Shaaban fitness platform.

## Projects
- `src/ShihabShaaban.Domain` — entities and enums
- `src/ShihabShaaban.Application` — DTOs, interfaces, service contracts
- `src/ShihabShaaban.Infrastructure` — EF Core, SQL Server, auth services, DI
- `src/ShihabShaaban.API` — controllers, middleware, auth/CORS/rate limiting/Swagger
- `tests/ShihabShaaban.UnitTests` — unit tests

## Prerequisites
- .NET SDK 10.0+
- SQL Server / LocalDB

## Configuration
Configure via `appsettings.Development.json`, user-secrets, or environment variables.

Required:
- `ConnectionStrings:DefaultConnection`
- `Jwt:Issuer`
- `Jwt:Audience`
- `Jwt:SigningKey` (strong secret, 32+ chars)

Optional:
- `Cors:AllowedOrigins` (array)
- `DevelopmentAccounts:Coach:Email`, `DevelopmentAccounts:Coach:Password`, optional `DevelopmentAccounts:Coach:FullName`
- `DevelopmentAccounts:Client:Email`, `DevelopmentAccounts:Client:Password`, optional `DevelopmentAccounts:Client:FullName`
- `Database:AutoMigrateOnStartup` (`true` to apply migrations + seed on startup in Development)

Development-only account emails/passwords and passwords must come from User Secrets or environment
variables; they are intentionally empty in `appsettings*.json`. The seeder is a no-op outside the
`Development` environment and never resets an existing user's password.

Example (User Secrets):
```bash
cd src/ShihabShaaban.API
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Server=(localdb)\\MSSQLLocalDB;Database=ShihabShaabanDb;Trusted_Connection=True;TrustServerCertificate=True;MultipleActiveResultSets=true"
dotnet user-secrets set "Jwt:SigningKey" "YOUR_STRONG_SECRET_KEY_HERE"

dotnet user-secrets set "DevelopmentAccounts:Coach:Email" "coach@shihab.local"
dotnet user-secrets set "DevelopmentAccounts:Coach:Password" "YOUR_DEV_COACH_PASSWORD"
dotnet user-secrets set "DevelopmentAccounts:Client:Email" "client@shihab.local"
dotnet user-secrets set "DevelopmentAccounts:Client:Password" "YOUR_DEV_CLIENT_PASSWORD"

# Optional display names (defaults: "Development Coach" / "Development Client")
dotnet user-secrets set "DevelopmentAccounts:Coach:FullName" "Development Coach"
dotnet user-secrets set "DevelopmentAccounts:Client:FullName" "Development Client"
```

Environment-variable equivalents (PowerShell):
```powershell
$env:DevelopmentAccounts__Coach__Email = "coach@shihab.local"
$env:DevelopmentAccounts__Coach__Password = "YOUR_DEV_COACH_PASSWORD"
$env:DevelopmentAccounts__Client__Email = "client@shihab.local"
$env:DevelopmentAccounts__Client__Password = "YOUR_DEV_CLIENT_PASSWORD"
```

## Run
```bash
dotnet restore
dotnet build
dotnet run --project src/ShihabShaaban.API
```

Swagger (Development): `https://localhost:<port>/swagger`

## EF Core migrations
Create migration:
```bash
dotnet ef migrations add <Name> --project src/ShihabShaaban.Infrastructure --startup-project src/ShihabShaaban.API --output-dir Data/Migrations
```

Apply migrations:
```bash
dotnet ef database update --project src/ShihabShaaban.Infrastructure --startup-project src/ShihabShaaban.API
```

Or run API with `--migrate`:
```bash
dotnet run --project src/ShihabShaaban.API -- --migrate
```

## Development test accounts

Two idempotent accounts are created only in `Development` when migrations/startup seeding runs:

| Role  | Email               | Password source                                  |
| ----- | ------------------- | ------------------------------------------------ |
| Coach | `coach@shihab.local` | `DevelopmentAccounts:Coach:Password` secret/env  |
| Client| `client@shihab.local`| `DevelopmentAccounts:Client:Password` secret/env |

Passwords are hashed with the existing `IPasswordHasher` implementation; plaintext is never stored.
Rerunning the seeder neither duplicates accounts nor changes existing passwords. A minimal
`ClientProfile` (no phone, birth date, gender, or coach notes) is created for the client because
the domain requires a one-to-one profile. There is no public registration endpoint for privileged
roles and no `Admin` role was introduced.

Apply migrations and seed, then run the API:

```bash
cd backend
dotnet restore
dotnet build
dotnet run --project src/ShihabShaaban.API -- --migrate
dotnet run --project src/ShihabShaaban.API
```

Alternatively set `Database:AutoMigrateOnStartup=true` (Development only) and start the API once:

```bash
dotnet user-secrets set "Database:AutoMigrateOnStartup" "true" # from src/ShihabShaaban.API
cd backend
dotnet run --project src/ShihabShaaban.API
```

Use either password at `POST /api/v1/auth/login` with its matching email, or enter the same
credentials in the SPA login form. Coach-only APIs (`/api/v1/contact-messages*`) return `403` for
`client@shihab.local`.

## Main endpoints
- `GET /api/v1/health`
- `POST /api/v1/contact-messages` (public, rate-limited; 5 requests / 10 minutes per IP)
- `GET /api/v1/contact-messages` (Coach only)
  - Query: `status` (`New|Read|Replied|Archived`), `search`, `sort` (`newest|oldest`),
    `page` (default 1), `pageSize` (default 20, max 100)
  - Response: `{ items, page, pageSize, totalCount, totalPages }`
- `GET /api/v1/contact-messages/summary` (Coach only)
  - Response: `{ total, new, read, replied, archived }`
- `GET /api/v1/contact-messages/{id}` (Coach only)
- `PATCH /api/v1/contact-messages/{id}/status` (Coach only; body `{ "status": "Read" }`)
- `POST /api/v1/auth/login` (rate-limited; 10 requests / 10 minutes per IP)
- `POST /api/v1/auth/refresh`
- `POST /api/v1/auth/logout`
- `GET /api/v1/auth/me` (authenticated)

## Security notes
- JWT access tokens are short-lived; refresh tokens are stored hashed and rotated.
- Role-based authorization is enforced server-side.
- Client ownership checks must be applied to future client-specific endpoints (no IDOR).
- No secrets or password hashes are exposed by API responses.
- `Microsoft.Extensions.Identity.Core` / transitive `System.Security.Cryptography.Pkcs` vulnerability warnings were observed during restore; review and update packages before production deployment.
- The SPA currently stores access/refresh tokens in `localStorage` and refreshes once on a `401`
  using a single-flight promise. Auth endpoints and `403` responses never trigger refresh; failed
  refresh and logout clear client state and storage. HttpOnly secure refresh cookies were not
  adopted because they require coordinated CORS/CSRF/same-site/HTTPS changes.

## Task 17 frontend integration and E2E

The `http` launch profile listens on `http://localhost:5180`. Keep the frontend dev server on
`http://localhost:5173` (or `https://localhost:5173`) so the configured CORS origins match.

Frontend environment (`.env.development` in the repository root):

```bash
VITE_API_BASE_URL=http://localhost:5180
```

Browser tests are in the root project and start Vite themselves; the API must already be running:

```bash
# from the repository root, once
npm install
npm run test:e2e:install

# run the suite (backend on http://localhost:5180)
VITE_API_BASE_URL=http://localhost:5180 npm run test:e2e
```

Required E2E environment: `E2E_COACH_PASSWORD` and `E2E_CLIENT_PASSWORD` must match the two
development secrets configured above. Optional overrides: `E2E_API_BASE_URL`, `E2E_COACH_EMAIL`,
`E2E_CLIENT_EMAIL`, and `E2E_JWT_KEY`. Run from PowerShell with:
`$env:E2E_COACH_PASSWORD = '...'; $env:E2E_CLIENT_PASSWORD = '...'; npm run test:e2e`
(or the bash prefix form on non-Windows shells). The suite records only the contact-message IDs it
creates; global teardown deletes those rows with `sqlcmd`. Restart the API between repeated rapid
runs to reset in-memory rate-limit counters.
