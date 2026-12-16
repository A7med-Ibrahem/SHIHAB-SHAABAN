# Technology Stack

## Status legend
- **Implemented:** present in code/config and used by current application.
- **Implemented (foundation/partial):** installed/configured but only part of intended domain is built.
- **Planned:** mentioned by requirements/architecture direction but not implemented as working product capability.

## Frontend (implemented)

| Area | Actual version / evidence | Status |
|---|---|---|
| React | `react ^19.3.1`, `react-dom ^19.3.1` (`package.json`) | Implemented |
| TypeScript | `typescript ~5.9.3`, strict app config (`tsconfig.app.json`: `strict`, `noUnusedLocals`, etc.) | Implemented |
| Vite | `vite ^8.3.8`, `@vitejs/plugin-react ^6.3.0` (`package.json`, `vite.config.ts`) | Implemented |
| React Router | `react-router-dom ^7.18.6` (`package.json`, `src/routes/*`) | Implemented |
| Tailwind CSS | `tailwindcss ^4.3.5`, `@tailwindcss/vite ^4.3.5` (`package.json`, `src/styles/index.css` uses `@import 'tailwindcss'` and `@theme inline`) | Implemented |
| i18next | `i18next ^27.2.4`, `react-i18next ^18.0.3` (`package.json`, `src/i18n/index.ts`) | Implemented |
| Icons | `lucide-react ^1.77.0` | Implemented |
| Charts | `recharts ^3.11.0` | Implemented (installed; limited/no major dashboard charting feature visible in audited routes) |
| Drag and drop | `@dnd-kit/core ^6.3.1`, `@dnd-kit/sortable ^10.0.0`, `@dnd-kit/utilities ^3.2.2` | Implemented (installed; no major production DnD feature evidenced beyond dependency presence) |
| Playwright E2E | `@playwright/test ^1.66.0`, `playwright.config.ts`, `e2e/task17.spec.ts` | Implemented |
| ESLint | `eslint ^10.15.0`, `typescript-eslint ^8.73.0`, React hooks/refresh plugins | Implemented |

### Frontend scripts
`dev`, `build` (`tsc -b && vite build`), `preview`, `typecheck`, `lint`, `lint:fix`, `test:e2e`, `test:e2e:install` (`package.json`).

## Backend (implemented foundation)

| Area | Actual version / evidence | Status |
|---|---|---|
| ASP.NET Core Web API | .NET `net10.0` projects (`backend/src/*/*.csproj`) | Implemented |
| EF Core | `Microsoft.EntityFrameworkCore.SqlServer 10.0.5`, `Microsoft.EntityFrameworkCore.Design 10.0.5`; InMemory `10.0.5` in tests | Implemented |
| SQL Server / LocalDB | SQL Server provider + LocalDB connection string in `appsettings.Development.json` | Implemented (dev config uses LocalDB) |
| JWT auth | `Microsoft.AspNetCore.Authentication.JwtBearer 10.0.5`, `System.IdentityModel.Tokens.Jwt 8.15.0`, custom token/password services | Implemented |
| Password hashing | `Microsoft.Extensions.Identity.Core 10.0.6` (`PasswordHasher<User>`) | Implemented (package advisory noted) |
| Swagger | `Swashbuckle.AspNetCore 7.3.2`, dev-only Swagger UI | Implemented |
| Rate limiting | built-in ASP.NET rate limiter (`FixedWindowLimiter`) in `Program.cs` | Implemented |
| Unit tests | `xunit 2.9.3`, `xunit.runner.visualstudio 3.1.4`, `Microsoft.NET.Test.Sdk 17.14.1`, `coverlet.collector 6.0.4` | Implemented |

## Planned / not implemented capabilities
| Capability | Status | Evidence |
|---|---|---|
| Coach-managed client CRUD/API/UI | Planned | `ClientProfile` entity exists; no client-management controller/endpoints |
| Workout management | Planned | No workout entities/controllers/migrations |
| Nutrition management | Planned | No nutrition entities/controllers/migrations |
| Progress tracking / check-ins / measurements backend | Planned | No progress entities/controllers/migrations |
| File uploads / before-after media storage | Planned | No upload endpoint/storage service |
| Payment gateway | Explicitly out of scope / not planned | Business rule: WhatsApp payments only |
| Public calculators | Explicitly out of scope for public site | No routes; future private-portal only if tasked |
| Public registration | Explicitly out of scope | No endpoint/UI |
| HttpOnly secure refresh-cookie auth | Planned security hardening | README/backend note; current localStorage + bearer refresh flow |

## Environment/config notes
- Frontend env: `VITE_API_BASE_URL`, `VITE_SITE_URL` (`.env.example`). Only `VITE_*` exposed.
- Backend config keys: `ConnectionStrings:DefaultConnection`, `Jwt:*`, `Cors:AllowedOrigins`, `DevelopmentAccounts:*`, `Database:AutoMigrateOnStartup`.
- Dev default API URL in backend launch profile: `http://localhost:5180` (https `https://localhost:7200`). Vite dev default: `http://localhost:5173`.
- `.env.example` contains example `https://localhost:7189`; actual local/E2E workflow uses `http://localhost:5180` (minor drift). 

## Dependency/advisory notes
- `npm audit` was reported clean after patching `cross-spawn` and `minimatch` (Task 17 evidence / README).
- NuGet advisories observed during restore (backend README): `Microsoft.Extensions.Identity.Core` and transitive `System.Security.Cryptography.Pkcs`; review/update before production deployment. No safe compatible fix confirmed in recorded Task 17/17.1 verification.