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

## Current implementation status (evidence-based)
- **Frontend:** Implemented (React 19 + TypeScript + Vite + Tailwind 4 + React Router 7 + i18next). Public website, login, coach shell, client shell, and dev-only preview routes exist. Most coach/client feature pages are honest placeholders.
- **Backend:** Implemented foundation (ASP.NET Core .NET 10 Web API + EF Core + SQL Server/LocalDB + JWT). Real endpoints exist for health, public contact submission, coach-only contact inbox/summary/status, and auth (`login/refresh/logout/me`).
- **Database:** Initial EF migration exists (`20261214140425_InitialCreate`) for `Users`, `ClientProfiles`, `ContactMessages`, `RefreshTokens`.
- **Implemented real flows:** Public contact form -> API -> SQL -> Coach inbox UI; coach login/session restore/refresh/logout; coach contact status updates.
- **Not implemented:** Public registration, client management CRUD, workouts, nutrition, progress tracking, file uploads, payments, calculators, coach/client business modules beyond shell/contact inbox, HttpOnly refresh-cookie auth migration.

## Last completed task
- **Task 17 — COMPLETED & VERIFIED (with documented caveats):** Real coach dashboard/contact inbox integration + auth hardening.
- **Task 17.1 — COMPLETED & VERIFIED:** Development-only idempotent seeded `Coach` and `Client` test accounts (`coach@shihab.local`, `client@shihab.local`) with env/User Secrets passwords, existing roles/password hasher, and minimal `ClientProfile` creation.
- **Evidence:** conversation checkpoint (Task 17/17.1 verification), `README.md`, `backend/README.md`, `e2e/task17.spec.ts`, `test-results/.last-run.json` (passed, 2026-12-14 18:08:58 local artifact), backend/frontend code.

## Next recommended task (documentation-inferred; confirm before implementation)
1. **Stabilize backend dependency advisories** (review/update `Microsoft.Extensions.Identity.Core` / transitive `System.Security.Cryptography.Pkcs` per backend README) — only with compatible verified fixes.
2. **Define/confirm original Task 18 roadmap item** (no Task 18-26 roadmap file found in workspace). Likely next product area based on current gaps: coach-managed client accounts/profile CRUD (backend + coach UI), respecting no-public-registration and ownership rules.
3. Do not start Task 18 implementation without an explicit task scope.

## Critical warnings / constraints
- Read docs before changing code. Inspect existing implementation first.
- Do **not** modify unrelated pages/features; preserve completed Tasks 01–17 behavior.
- **No multi-coach SaaS. No public registration. No payment gateway. No fake client images/data/testimonials/results.**
- Preserve **Arabic RTL / English LTR** and `shihab-language` localStorage behavior.
- Keep brand identity: dark premium performance (`#101010`, `#2A2A2A`, `#D62828`, `#F5F5F5`, Montserrat/Cairo).
- Frontend auth currently uses `localStorage` access/refresh tokens with single-flight refresh and 401-only retry; this is an intentional documented tradeoff. Do not migrate to HttpOnly cookies without coordinated backend/frontend CORS+CSRF+same-site+HTTPS work.
- `DevelopmentAccountSeeder` is Development-only, idempotent, and never resets existing passwords. Dev credentials must come from User Secrets/env vars.
- No `.git` repo detected at workspace root during this audit; task history before Task 05 reports is reconstructed from code/docs evidence.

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
- [Testing and QA](docs/TESTING_AND_QA.md)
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
