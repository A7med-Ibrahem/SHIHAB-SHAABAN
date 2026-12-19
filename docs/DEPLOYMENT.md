# Deployment Guide

## Overview
- **Frontend**: Vercel (HTTPS). Source: this repo.
- **Backend**: MonsterASP (IIS, in-process, HTTP). URL: `http://shihab-shaaban.flyasp.net`.
- **Database**: SQL Server on databaseasp.net (production). Local dev uses LocalDB.

No secrets are stored in git. Production secrets live only on the server (or hosting env vars).

## Required configuration keys (proven from code)

| Key | Required | Where read | What happens if missing/invalid |
|---|---|---|---|
| `ConnectionStrings:DefaultConnection` | Yes (for DB features) | `DependencyInjection.cs` / EF Core | `InvalidOperationException("Connection string 'DefaultConnection' is missing.")` at startup when DB is used |
| `Jwt:Issuer` | Yes | `Program.cs` startup validation | Startup throws: `JWT configuration is invalid. Configure Jwt:Issuer and Jwt:Audience...` |
| `Jwt:Audience` | Yes | `Program.cs` startup validation | Same as Issuer |
| `Jwt:SigningKey` | Yes | `Program.cs` startup validation + JWT bearer | Missing: `JWT signing key is missing... Set Jwt__SigningKey...`; <32 UTF-8 bytes: `JWT signing key is invalid... must contain at least 32 UTF-8 bytes (256 bits) for HS256.` |
| `Jwt:AccessTokenMinutes` | Yes (>0) | `Program.cs` / `JwtTokenService` | Startup throws: `JWT lifetime configuration is invalid...` |
| `Jwt:RefreshTokenDays` | Yes (>0) | `Program.cs` / `AuthService` | Same |
| `Cors:AllowedOrigins` | Recommended | `Program.cs` CORS | If empty and Vercel preview disabled, cross-origin browser requests are denied (safe default) |
| `Https:Redirect` | Optional (default `false`) | `Program.cs` | When `false` no HTTPS redirect (required for current HTTP-only host) |
| `Swagger:Enabled` | Optional | `Program.cs` | Defaults to `true` in Development, `false` otherwise when not set |
| `Diagnostics:ExposeErrorDetails` | Optional (default `false`) | `Program.cs` exception handler | When `true`, ProblemDetails `detail` includes exception type + message only (no stack trace, no connection string). Turn OFF after debugging. |
| `Database:AutoMigrateOnStartup` | Optional (default `false`) | `Program.cs` | When `true` in Development, applies migrations + seeds dev accounts on startup |

## Production secrets (server-only, never in git)

### Recommended (current): local `appsettings.Production.json` included in publish (gitignored)
- File: `backend/src/ShihabShaaban.API/appsettings.Production.json` (local only, gitignored). Template: `appsettings.Production.json.example`.
- The csproj copies it to publish output **only when the file exists locally** (`CopyToPublishDirectory=PreserveNewest`, `CopyToOutputDirectory=Never`) so it is included in `dotnet publish` and Visual Studio Web Deploy.
- It is **not** copied to Debug/build output and is **not** loaded during local Development runs (`ASPNETCORE_ENVIRONMENT=Development` loads `appsettings.Development.json`).
- The owner fills the real DB password in this local file (placeholder `PUT_DB_PASSWORD_HERE`). Startup fails fast in Production if the placeholder is still present.
- Never commit/share/paste this file.

### Alternative: server-only file (manual on host)
You can also keep `appsettings.Production.json` only on the server. It survives Web Deploy because the publish profile uses `SkipExtraFilesOnServer=true`.

Create it once on the server (see Egyptian Arabic steps in the final report / below). Template: `backend/src/ShihabShaaban.API/appsettings.Production.json.example`.

Example (FAKE values — replace with real ones on server only):
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=YOUR_SQL_SERVER;Database=YOUR_DB;User Id=YOUR_DB_USER;Password=YOUR_DB_PASSWORD;Encrypt=True;TrustServerCertificate=True;MultipleActiveResultSets=True;"
  },
  "Jwt": {
    "Issuer": "ShihabShaaban.Api",
    "Audience": "ShihabShaaban.Frontend",
    "SigningKey": "PUT-A-RANDOM-64-CHAR-KEY-HERE-MINIMUM-32-BYTES",
    "AccessTokenMinutes": 15,
    "RefreshTokenDays": 14
  },
  "Cors": {
    "AllowedOrigins": [
      "https://YOUR-FRONTEND-DOMAIN.vercel.app",
      "https://www.YOUR-DOMAIN.com"
    ],
    "AllowVercelPreview": false,
    "VercelPreviewProjectPrefix": "shihab-shaaban"
  },
  "Https": { "Redirect": false },
  "Swagger": { "Enabled": false },
  "Diagnostics": { "ExposeErrorDetails": false },
  "Database": { "AutoMigrateOnStartup": false }
}
```

### Also supported: environment variables (override config)
Environment variables take precedence (loaded after JSON files). IIS/hosting variables use `__` as the colon separator:
- `ConnectionStrings__DefaultConnection`
- `Jwt__Issuer`
- `Jwt__Audience`
- `Jwt__SigningKey` (preferred for the signing key)
- `Cors__AllowedOrigins__0`, `Cors__AllowedOrigins__1`, ...

## Generate a strong JWT signing key (PowerShell)
Run locally (do NOT paste the key into git):
```powershell
$bytes = New-Object byte[] 64
[System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
($bytes | ForEach-Object { $_.ToString('x2') }) -join ''
```
This produces a 128-char hex string (64 bytes). Store it only in the server `appsettings.Production.json` or as `Jwt__SigningKey`.

## Local development (never touches production DB)

1. Prereqs: .NET 10 SDK, SQL Server LocalDB (comes with Visual Studio) or SQL Server.
2. Backend config: `backend/src/ShihabShaaban.API/appsettings.Development.json` points to LocalDB:
   `Server=(localdb)\MSSQLLocalDB;Database=ShihabShaabanDb;Trusted_Connection=True;MultipleActiveResultSets=True;TrustServerCertificate=True`
   JWT signing key for dev is in `appsettings.Development.json` (dev-only value) or override with User Secrets:
   ```powershell
   cd backend/src/ShihabShaaban.API
   dotnet user-secrets set "Jwt:SigningKey" "DEV_ONLY_YOUR_LOCAL_KEY_32_CHARS_MIN"
   ```
3. Apply migrations locally:
   ```powershell
   cd backend/src/ShihabShaaban.API
   dotnet ef database update --project ../ShihabShaaban.Infrastructure --startup-project .
   ```
4. Run backend:
   ```powershell
   cd backend/src/ShihabShaaban.API
   dotnet run --launch-profile http
   ```
   API: `http://localhost:5180`, Swagger: `http://localhost:5180/swagger`.
5. Run frontend:
   ```powershell
   npm install
   npm run dev
   ```
   Frontend: `http://localhost:5173` (uses `.env.development` -> `VITE_API_BASE_URL=http://localhost:5180`).

## Build / publish backend
```powershell
cd backend
dotnet restore ShihabShaaban.slnx
dotnet build ShihabShaaban.slnx -c Release
dotnet test ShihabShaaban.slnx -c Release
dotnet publish src/ShihabShaaban.API/ShihabShaaban.API.csproj -c Release -o ./publish
```
Upload the contents of `backend/publish/` to MonsterASP (Web Deploy / File Manager). `web.config` is included (keeps `hostingModel=inprocess`, `stdoutLogEnabled=false`). `appsettings.Production.json` is NOT in publish output (server keeps its own).

## EF Core migration script (idempotent)
```powershell
dotnet ef migrations script --idempotent --project backend/src/ShihabShaaban.Infrastructure --startup-project backend/src/ShihabShaaban.API -o migrate.sql
```
Review `migrate.sql` before running on production. Do NOT run destructive commands.

## Create/reset coach account on production (no secrets in files)
```powershell
cd backend/src/ShihabShaaban.API
$env:Bootstrap__CoachEmail="coach@example.com"
$env:Bootstrap__CoachPassword="STRONG_PASSWORD_HERE"
$env:Bootstrap__CoachFullName="Shihab Shaaban"
# set to true ONLY if you intentionally want to reset an existing coach password:
$env:Bootstrap__ForcePasswordReset="false"
dotnet run -c Release -- --create-coach
```
Or set the same keys as server env vars and run the published app once with `--create-coach`.

## Debugging startup (500.30) safely
1. Temporarily set `stdoutLogEnabled="true"` in the server `web.config` (same folder as dll). Ensure a `logs` folder exists.
2. Reproduce the request.
3. Read `logs\stdout_*.log` on the server. It will show the startup config presence/absence line and the real exception.
4. **Set `stdoutLogEnabled="false"` back** and delete logs.
5. Optional: set `Diagnostics:ExposeErrorDetails` to `true` in server `appsettings.Production.json` to see exception type/message in API 500 responses (no stack trace). **Turn it off after debugging.**

## Vercel frontend
- Option A (recommended now, HTTP-only backend): set `VITE_API_BASE_URL` to empty string. `vercel.json` rewrites `/api/*` to `http://shihab-shaaban.flyasp.net/api/*` (server-side proxy, avoids browser mixed-content).
- Option B (when backend has HTTPS): set `VITE_API_BASE_URL=https://shihab-shaaban.flyasp.net` and add the Vercel domain to backend `Cors:AllowedOrigins`.
- `vercel.json` also contains SPA fallback rewrite to `/index.html`.

## Security notes
- `appsettings*.json` in repo contain NO real secrets. Real DB password was removed; rotate it in databaseasp.net and store new one only in server `appsettings.Production.json`.
- Publish profiles (`*.pubxml`) contain hosting username and are gitignored.
- Do not commit `appsettings.Production.json`, `.env`, `*.local.md`.

## Troubleshooting
- **500.30**: startup crash. Enable stdout log (see above). Most common: missing `Jwt__SigningKey` / missing connection string / invalid key length.
- **Login 500 after startup**: set `Diagnostics:ExposeErrorDetails=true` temporarily, call login, read `detail` (exception type + message only), then turn off. Also check `GET /api/v1/health` and `GET /api/v1/health/db`.
- **CORS/preflight fails**: ensure frontend origin is in `Cors:AllowedOrigins`; ensure `Https:Redirect` is `false` on HTTP-only host.
- **Mixed content on Vercel**: use Option A (empty `VITE_API_BASE_URL` + vercel rewrite).

