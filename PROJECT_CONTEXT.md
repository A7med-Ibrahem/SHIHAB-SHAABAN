# PROJECT_CONTEXT.md — SHIHAB SHAABAN

> **Main entry point for future AI agents and developers.** Read this file first, then follow the linked documentation.

## Project summary
- **Project:** SHIHAB SHAABAN — Personal Training & Fitness Coaching.
- **Type:** Single-coach fitness coaching platform (not multi-coach SaaS).
- **Coach:** Shihab Shaaban only.
- **Audience:** Men and women; online and offline/gym coaching.
- **Languages:** English (default, LTR) and Arabic (RTL). Language preference stored in `localStorage` key `shihab-language`.
- **Currency default:** EGP.
- **Business model:** Coach-managed clients. Payments handled via WhatsApp. No payment gateway. No public fitness calculators (calculators, if added, belong to private portal). No public client registration.
- **Content policy:** No fake client photos, no placeholder client images presented as real clients, no fabricated testimonials/results/prices. Real clients and before/after photos will be added by coach later.

## Current implementation status (evidence-based, 2026-12-24)
- **Frontend:** Implemented (React 19 + TypeScript + Vite + Tailwind 4 + React Router 7 + i18next). Public website, login, coach shell, client shell, dev-only preview routes, and full coach/client feature areas for client management, subscriptions/manual payments (Phase 2), and workouts (Phase 3). Coach/client area pages use `React.lazy` + accessible `Suspense` fallback; public pages are unchanged. Several remaining coach/client routes are intentional honest placeholders.
- **Backend:** Implemented (ASP.NET Core .NET 10 Web API + EF Core + SQL Server/LocalDB + JWT + role policies + rate limiting + Swagger). Real endpoints for health, public contact, auth, coach client management/profile/reset, Phase 1 client foundation, Phase 2 subscriptions/payments/CSV, and Phase 3 28 protected workout endpoints.
- **Database:** Additive migrations `20261214140425_InitialCreate`, `20261220115711_Phase1ClientProfileAndPasswordPolicy`, `20261221080410_Phase2SubscriptionsAndPayments`, `20261222070159_Phase3WorkoutLibraryAndPlans` (Phase 3 SQL: `backend/migrations-sql/phase3_console.sql`). Phase 3 protects training history with soft-removal (`IsRemoved`/`RemovedAtUtc`) and 3 CASCADE / 10 NO ACTION FKs.
- **Implemented real flows:** Public contact -> coach inbox; coach login/session/refresh/logout; coach-managed client CRUD + forced password change; EGP subscriptions/manual payments; internal exercise library + templates + client plans + session/set logging + progression charts; Starter Library explicit coach import (37 real exercises, 2 PPL templates, 37 oembed-verified YouTube links, lazy `ppl.json`).
- **Not implemented:** Public registration, payment gateway, nutrition management, general progress check-ins/measurements/water backend, file uploads, public calculators, HttpOnly refresh-cookie auth migration.

## Last completed task
- **Phase 3 M5 + Starter Library S1–S5 — COMPLETED & LOCALLY VERIFIED (uncommitted):** root-cause fix for the browser login flake (Development-only rate-limiter headroom; Production strict), `e2e/phase3.spec.ts` (4/4), all four Playwright specs (16/16), route-level code splitting (main chunk 1,014.73 kB -> 640.71 kB), `validate:starter-pack` (37/37 verified links), `docs/STARTER_LIBRARY.md`, verified API routes in docs, production-readiness checks, and 146/146 backend unit tests.
- **Evidence:** `docs/reports/PHASE3_WORKOUTS_REPORT.md`, `docs/TESTING_AND_QA.md`, `docs/STARTER_LIBRARY.md`, `docs/CURRENT_PROJECT_STATUS.md`.

## Next recommended task (confirm before implementation)
1. **Stabilize backend dependency advisories** (`Microsoft.Extensions.Identity.Core` / transitive `System.Security.Cryptography.Pkcs` per backend README) — only with compatible verified fixes.
2. **Safe deployment** following `docs/PRODUCTION_MIGRATIONS.md` (database first, backend second, frontend last), then coach-reviewed Starter Library import following `docs/STARTER_LIBRARY.md`.
3. Do not commit/push or start new feature scope without explicit instruction.

## Critical warnings / constraints
- Read docs before changing code. Inspect existing implementation first.
- Do **not** modify unrelated pages/features; preserve completed Tasks 01–17 behavior.
- **No multi-coach SaaS. No public registration. No payment gateway. No fake client images/data/testimonials/results.**
- Preserve **Arabic RTL / English LTR** and `shihab-language` localStorage behavior.
- Keep brand identity: dark premium performance (`#101010`, `#2A2A2A`, `#D62828`, `#F5F5F5`, Montserrat/Cairo).
- Frontend auth currently uses `localStorage` access/refresh tokens with single-flight refresh and 401-only retry; this is an intentional documented tradeoff. Do not migrate to HttpOnly cookies without coordinated backend/frontend CORS+CSRF+same-site+HTTPS work.
- `DevelopmentAccountSeeder` is Development-only, idempotent, and never resets existing passwords. Dev credentials must come from User Secrets/env vars.
- Git repo exists at workspace root (`main`); Phase 1–3 + Starter Library work is uncommitted/unpushed by design. Task history before Task 05 reports is reconstructed from code/docs evidence.

## Documentation map
- [Project overview](docs/PROJECT_OVERVIEW.md)
- [Business requirements](docs/BUSINESS_REQUIREMENTS.md)
- [Design system](docs/DESIGN_SYSTEM.md)
- [Technology stack](docs/TECHNOLOGY_STACK.md)
- [Project architecture](docs/PROJECT_ARCHITECTURE.md)
- [Folder structure](docs/FOLDER_STRUCTURE.md)
- [Routes and pages](docs/ROUTES_AND_PAGES.md)
- [Components reference](docs/COMPONENTS_REFERENCE.md)
- [Task history (01–17.1)](docs/TASK_HISTORY.md)
- [Current project status](docs/CURRENT_PROJECT_STATUS.md)
- [Roadmap](docs/ROADMAP.md)
- [Backend and database](docs/BACKEND_AND_DATABASE.md)
- [Production migrations](docs/PRODUCTION_MIGRATIONS.md)
- [Testing and QA](docs/TESTING_AND_QA.md)
- [Starter Library](docs/STARTER_LIBRARY.md)
- [Phase 3 report](docs/reports/PHASE3_WORKOUTS_REPORT.md)
- [AI development rules](docs/AI_DEVELOPMENT_RULES.md)

## Existing reference docs (pre-existing, preserved)
- [Design system (original)](docs/design-system.md)
- [Localization (original)](docs/localization.md)
- [UI components (original)](docs/ui-components.md)
- [Task reports](docs/reports/)
- [Tasks 09-12 browser QA evidence](docs/reports/tasks-09-12-evidence/README.md)
- [Root README](README.md)
- [Backend README](backend/README.md)


## Client Management Addendum (2026-12-16)
- Real coach-managed Client Management is implemented (not placeholder): `/coach/clients` and `/coach/clients/:clientId`.
- Backend CoachOnly API: `/api/v1/coach/clients` (list/get/create/update/status). Uses existing User+ClientProfile model, existing password hasher, no public registration, no password/token exposure in DTOs.
- Deactivation is enforced server-side (inactive login/refresh blocked; JWT OnTokenValidated rejects inactive/missing users; refresh tokens revoked on deactivation).
- Verified local dev accounts (user-secrets, not committed): coach@shihab.local / client@shihab.local (both login verified 2026-12-16). No DB migration required.
- Caveats: NuGet advisories remain; no new Playwright client-management spec; temp password shown once in UI after creation.
