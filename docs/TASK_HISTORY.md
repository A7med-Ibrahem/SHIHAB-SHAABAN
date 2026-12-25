# Task History (Task 01–17.1)

## Evidence policy
- This history is based on workspace evidence available during audit: `README.md`, `backend/README.md`, `docs/reports/*`, code/config inspection, e2e artifacts, and the Task 17/17.1 conversation checkpoint.
- **No `.git` repository** was detected at workspace root; commit history was unavailable.
- No task report files were found for Tasks 01–04 or 13–16. Those entries are marked accordingly and do not invent missing details.
- Status labels used: **COMPLETED & VERIFIED**, **COMPLETED WITH CAVEATS**, **PARTIALLY COMPLETED**, **NOT IMPLEMENTED**, **BLOCKED**, **PENDING USER ACCEPTANCE**.

## Chronological record

| Task | Title (evidence) | Status | Evidence |
|---|---|---|---|
| 01 | Project scaffold / foundation (exact title not found) | NOT VERIFIED (reconstructed) | Task 05 audit references "Tasks 01–04 are treated as fixed foundations"; codebase contains Vite/React/TS scaffold. |
| 02 | Brand/design foundation (exact title not found) | NOT VERIFIED (reconstructed) | `src/config/brand.ts`, `src/styles/index.css`, `docs/design-system.md`; Task 05 audit treats brand tokens as foundation. |
| 03 | Localization/i18n foundation (exact title not found) | NOT VERIFIED (reconstructed) | `src/i18n/*`, `docs/localization.md`; English default + `shihab-language` + RTL/LTR behavior implemented. |
| 04 | Routing/layout shell foundation (exact title not found) | NOT VERIFIED (reconstructed) | `src/routes/*`, layouts/pages skeleton existed before Task 05 audit. |
| 05 | Reusable UI component foundation | COMPLETED & VERIFIED (report evidence) | `docs/reports/TASK_05_PRE_IMPLEMENTATION_AUDIT.md` (+ implementation referenced by `docs/ui-components.md`, code in `src/components/ui/*`) |
| 06A | Public Website Layout & Navigation | COMPLETED (report) | `docs/reports/TASK_06A_PRE_IMPLEMENTATION_AUDIT.md`, `TASK_06A_IMPLEMENTATION_REPORT.md` |
| 06B | Coach Dashboard Shell & Navigation | COMPLETED (report) | `docs/reports/TASK_06B_PRE_IMPLEMENTATION_AUDIT.md`, `TASK_06B_IMPLEMENTATION_REPORT.md` |
| 06C | Client Portal Shell & Navigation | COMPLETED (report) | `docs/reports/TASK_06C_PRE_IMPLEMENTATION_AUDIT.md`, `TASK_06C_IMPLEMENTATION_REPORT.md` |
| 07 | Public Website: Homepage & Brand Experience | COMPLETED (report) | `docs/reports/TASK_07_PRE_IMPLEMENTATION_AUDIT.md`, `TASK_07_IMPLEMENTATION_REPORT.md` |
| 08 | About Shihab page | COMPLETED — verification passed (report) | `docs/reports/TASK_08_PRE_IMPLEMENTATION_AUDIT.md`, `TASK_08_IMPLEMENTATION_REPORT.md` |
| 09–12 | Public Services/Programs/Transformations/Testimonials/Pricing (grouped) | COMPLETED — acceptance criteria met within frontend-only scope (report) | `docs/reports/TASKS_09_12_PRE_IMPLEMENTATION_AUDIT.md`, `TASKS_09_12_IMPLEMENTATION_REPORT.md`, `docs/reports/tasks-09-12-evidence/*` |
| 13 | Unknown (no report found) | NOT VERIFIED / MISSING EVIDENCE | No file/report found in workspace. Task 17 checkpoint states "Preserve Tasks 01–16 behavior", implying completion in project narrative but details unverifiable. |
| 14 | Unknown (no report found) | NOT VERIFIED / MISSING EVIDENCE | Same as Task 13. |
| 15 | Unknown (no report found) | NOT VERIFIED / MISSING EVIDENCE | Same as Task 13. |
| 16 | Unknown (no report found) | NOT VERIFIED / MISSING EVIDENCE | Same as Task 13. |
| 17 | Coach dashboard real contact inbox + auth hardening | COMPLETED & VERIFIED (with caveats) | Conversation checkpoint + code + e2e + READMEs. |
| 17.1 | Development-only seeded Coach/Client test accounts | COMPLETED & VERIFIED | Conversation checkpoint + code + tests + READMEs. |
| Phase 1 | Client Foundation (profile fields, password policy, coach reset, contact prefill) | COMPLETED WITH CAVEATS (uncommitted; E2E written, not run) | `docs/reports/PHASE1_CLIENT_FOUNDATION_REPORT.md`, `docs/PRODUCTION_MIGRATIONS.md`, Phase 1 command evidence below. |
| Phase 2 | Subscriptions and manual payments | COMPLETED WITH CAVEATS (uncommitted; locally verified) | `docs/reports/PHASE2_SUBSCRIPTIONS_PAYMENTS_REPORT.md`, `docs/PRODUCTION_MIGRATIONS.md`. |
| Phase 3 | Workout library, templates, client plans and session logs (backend only) | COMPLETED WITH CAVEATS (uncommitted; locally verified; UI not started) | `docs/reports/PHASE3_WORKOUTS_REPORT.md`, `docs/PRODUCTION_MIGRATIONS.md`, local build/test/live matrix below. |

---

## Task 01 — Project scaffold / foundation (reconstructed)
- **Status:** NOT VERIFIED (no task report found).
- **Evidence-based objective:** establish initial React/TypeScript/Vite project scaffold.
- **Implemented evidence:** `package.json`, `vite.config.ts`, `tsconfig*.json`, `index.html`, `src/main.tsx`, `src/app/App.tsx`.
- **Constraints/decisions:** not documented in a report file.
- **Verification:** not documented.
- **Caveat:** exact task name/scope cannot be verified.

## Task 02 — Brand/design foundation (reconstructed)
- **Status:** NOT VERIFIED (no task report found).
- **Evidence-based objective:** establish premium dark brand tokens and global styling.
- **Implemented evidence:** `src/config/brand.ts`, `src/types/brand.ts`, `src/utils/applyBrand.ts`, `src/utils/color.ts`, `src/styles/index.css`, `docs/design-system.md`.
- **Key decisions visible in code:** `#101010/#2A2A2A/#D62828/#F5F5F5`, Montserrat/Cairo, token publishing via CSS variables, Tailwind 4 `@theme inline`.
- **Caveat:** no task report; details reconstructed from implementation.

## Task 03 — Localization foundation (reconstructed)
- **Status:** NOT VERIFIED (no task report found).
- **Evidence-based objective:** add EN/AR i18n, RTL/LTR, persistence.
- **Implemented evidence:** `src/i18n/*`, `src/hooks/useDocumentLanguage.ts`, `src/utils/formatting.ts`, `docs/localization.md`, `LanguageSwitcher`.
- **Key decisions visible in code:** default `en`, supported `en/ar`, `localStorage` key `shihab-language`, no browser-language detection, `applyDocumentLanguage()` sets lang/dir/font.
- **Caveat:** no task report; details reconstructed from implementation.

## Task 04 — Routing/layout shell foundation (reconstructed)
- **Status:** NOT VERIFIED (no task report found).
- **Evidence-based objective:** create route map and initial page/layout shells.
- **Implemented evidence:** `src/routes/routePaths.ts`, route modules, layouts, placeholder pages pattern.
- **Caveat:** no task report.

## Task 05 — Reusable UI component foundation
- **Status:** COMPLETED & VERIFIED (per code + docs; report is pre-implementation audit).
- **Objective (audit):** build reusable UI component foundation for public/coach/client without business logic/auth/API.
- **Requirements/constraints:** preserve Tasks 01–04; token-only styling; no new deps (Select native); no light theme; no fake business data; RTL/LTR support.
- **Implemented (code evidence):** UI primitives under `src/components/ui/*` (Button, Input, Textarea, Select, Checkbox, Switch, Badge, Card, Avatar, Tabs, Dialog, Dropdown, Tooltip, Spinner, Skeleton, EmptyState, ToastProvider/useToast); showcase at `src/dev/ComponentShowcase.tsx`; docs `docs/ui-components.md`.
- **Files created/modified:** documented in codebase and `docs/ui-components.md`; audit file `docs/reports/TASK_05_PRE_IMPLEMENTATION_AUDIT.md`.
- **Technical decisions:** native select, compound dropdown, portal dialog/toast, focus trap/roving focus, token-driven classes.
- **Verification:** `docs/ui-components.md` notes browser QA not performed in implementation environment; no execution log in report.
- **Caveats:** showcase is dev-only; browser QA/manual checks were noted as needed.

## Task 06A — Public Website Layout & Navigation
- **Status:** COMPLETED (implementation report).
- **Objective:** public shell only (navbar, mobile nav, footer, WhatsApp integration), no page content.
- **Implemented:** sticky semantic header/wordmark/nav links/language/login/WhatsApp CTA; dialog mobile menu; four-column footer; centralized WhatsApp helper; `public` i18n namespace additions.
- **Files (report):** created `PublicNavbar.tsx`, `PublicMobileMenu.tsx`, `PublicFooter.tsx`, `WhatsAppLink.tsx`, `publicNavigation.ts`, `whatsapp.ts`; modified `PublicLayout.tsx`, `en.ts`, `ar.ts`, etc. (see report).
- **Technical decisions:** route-driven nav config, existing `LanguageSwitcher` reused, no new deps, no fake contact info, accessible mobile dialog.
- **Verification (report):** `npm run typecheck`, `npm run lint`, `npm run build` passed (2026-11-24). Manual browser QA not executed in environment.
- **Caveats:** placeholder page content remained; no backend/auth changes.

## Task 06B — Coach Dashboard Shell & Navigation
- **Status:** COMPLETED (implementation report).
- **Objective:** coach dashboard shell/navigation only.
- **Implemented:** collapsible desktop sidebar (272px/80px), grouped 12+ route links, sticky topbar with route-derived title, mobile dialog nav, language switcher, UI-only notifications/profile dropdown.
- **Files (report):** created coach layout components/hooks/config (`coachNavigation.ts`, topbar/sidebar/mobile nav); modified `CoachLayout.tsx`, i18n locale files.
- **Technical decisions:** `matchPath` with `end: true` for active/title resolution (no string-prefix heuristics); reused existing UI primitives/tokens.
- **Verification:** report states typecheck/lint/build passed (per report context).
- **Caveats:** no business functionality; nav items route to placeholders.

## Task 06C — Client Portal Shell & Navigation
- **Status:** COMPLETED (implementation report).
- **Objective:** client portal shell/navigation only.
- **Implemented:** mobile-first topbar, desktop sidebar, fixed bottom nav (Home/Workout/Nutrition/Progress + More), More dialog containing all links, profile dropdown with real routes only.
- **Files (report):** created client layout components/hooks/config; modified `ClientLayout.tsx`, i18n.
- **Technical decisions:** route-aware active/title matching via `matchPath end:true`; no fake notifications/data.
- **Verification:** report indicates implementation complete; verification details in report.
- **Caveats:** all client pages were/are placeholders.

## Task 07 — Public Website: Homepage & Brand Experience
- **Status:** COMPLETED (implementation report).
- **Objective:** public homepage and brand experience only.
- **Implemented:** hero with reserved coach-photo treatment + WhatsApp/internal CTAs; brand intro; training format overview; process-based programs preview; neutral transformations preview (no fake results); testimonials empty state (no fake quotes); WhatsApp conversion section; EN/AR copy in `public` namespace.
- **Files (report):** modified `HomePage.tsx`, `publicNavigation.ts`, i18n locales; added `src/pages/public/home/*`.
- **Technical decisions:** honest empty/placeholder states; no invented metrics/testimonials/prices; reserved visual area for future official coach photo.
- **Verification (report):** `typecheck`, `lint`, `build` passed.
- **Caveats:** no inner public pages rebuilt; stats/video may be intentionally unconfigured.

## Task 08 — About Shihab Page
- **Status:** IMPLEMENTATION COMPLETE — verification passed (report).
- **Objective:** full public `/about` page only.
- **Implemented:** 8-section About page (hero, story, philosophy, timeline, online/offline formats, inclusivity, values, closing WhatsApp CTA), 5 intentional CSS-only media reservations, bilingual `public.about` copy.
- **Files (report):** modified `AboutPage.tsx`, `pages/en.ts`, `pages/ar.ts`, `pages/types.ts`, `ui-components.md` (note); added `src/pages/public/about/*` and report files.
- **Technical decisions:** no invented personal facts/credentials/locations/prices/results; temporary editorial copy labeled in content strategy.
- **Verification (report):** `npm run typecheck`, `npm run lint`, `npm run build` passed; dist confirmed `/about` present.
- **Caveats:** image reservations remain until real assets provided.

## Tasks 09–12 — Public Services, Programs, Transformations, Testimonials, Pricing (grouped)
- **Status:** IMPLEMENTATION COMPLETE — acceptance criteria met within frontend-only scope (report).
- **Objective:** complete the five linked public pages with shared media/empty-state architecture and bilingual content.
- **Implemented:** full pages for `/services`, `/programs`, `/transformations`, `/testimonials`, `/pricing`; shared `MediaFrame`/`BeforeAfterSlider`/`TransformationGallery`/`TestimonialCard` patterns; reserved image architecture; EN/AR page content; no backend/CRUD/payments/fake data.
- **Files:** broad set across `src/pages/public/*`, `src/components/common/public/*`, `src/config/imageAssets.ts`, `src/features/transformations|testimonials/*`, i18n pages/types, public image dirs, dev preview, evidence artifacts (see report).
- **Technical decisions:** publishable+consent-filtered records; empty data arrays by design; pricing uses `priceEgp: null`; dev-only QA fixtures.
- **Verification (report):** `npm run typecheck`, `npm run lint`, `npm run build` passed. Browser QA evidence captured under `docs/reports/tasks-09-12-evidence/` (58 captures + interactions; 0 overflow/key-leak/console/network errors reported by harness).
- **Caveats:** build chunk-size warning (~602 kB / ~161 kB gzip) reported; real client media/testimonials/prices still absent by business rule.

## Tasks 13–16 — Missing reports / unverifiable details
- **Status:** NOT VERIFIED / MISSING EVIDENCE.
- **Evidence:** no `TASK_13*`..`TASK_16*` report files found in `docs/reports/`. No git history.
- **Context:** Task 17 checkpoint instruction says "Preserve Tasks 01–16 behavior", which indicates Tasks 13–16 were considered completed in project flow, but their objectives, file changes, and verification cannot be reconstructed from a dedicated report in this workspace.
- **Action needed:** if original reports exist elsewhere, import them into `docs/reports/` and update this history.

## Task 17 — Coach dashboard real contact inbox + auth hardening
- **Status:** COMPLETED & VERIFIED (with caveats).
- **Objective:** replace coach contact/inbox placeholders with real backend-backed dashboard/inbox and harden auth/session flow.
- **Requirements/constraints:** preserve Tasks 01–16 behavior; no public homepage/navbar redesign; no fake stats/messages/clients/payments/testimonials; no weakened server-side authorization.
- **Implemented (checkpoint + code):** real coach dashboard overview + contact inbox; paged/filtered contact-message APIs (`list`, `summary`, `detail`, `status`); Coach-only server enforcement; auth hardening (single-flight refresh, 401-only retry, auth endpoints and 403 never refresh); frontend API bridge integration; docs updates.
- **Files/components (key):** `src/pages/coach/CoachOverviewPage.tsx`, `src/pages/coach/CoachContactInboxPage.tsx`, `src/features/auth/*`, `src/lib/api/client.ts`, `backend/src/ShihabShaaban.API/Controllers/ContactMessagesController.cs`, `AuthController.cs`, backend auth/contact services, DTOs, Program config.
- **Technical decisions:** kept SPA localStorage token storage (no HttpOnly refresh-cookie migration due to CORS/CSRF/same-site/HTTPS coordination). Login/contact rate limits added.
- **Verification (checkpoint):** frontend typecheck/lint/build pass; `dotnet build` 0 errors/20 warnings; `npm audit` 0 after fix; E2E 6/6; smoke 15/15; client JWT 403 on coach-only endpoints.
- **Caveats/blockers:** localStorage XSS tradeoff remains; NuGet advisories unresolved (`Microsoft.Extensions.Identity.Core 10.0.6`, transitive `System.Security.Cryptography.Pkcs 9.0.10`).

## Task 17.1 — Development-only seeded Coach/Client test accounts
- **Status:** COMPLETED & VERIFIED.
- **Objective:** provide real local dev test accounts for both roles without weakening security.
- **Requirements/constraints:** Development-only; idempotent; use existing roles only (no Admin); use existing password hasher; read emails/passwords from env/User Secrets; never hardcode passwords or expose them publicly; no reset of existing passwords; no duplicate accounts; create required `ClientProfile` via existing domain rules.
- **Implemented:** `DevelopmentAccountSeeder` (`backend/src/ShihabShaaban.Infrastructure/Data/DevelopmentAccountSeeder.cs`) registered in DI and run only in Development during `ApplyMigrationsAndSeedAsync`. Config keys: `DevelopmentAccounts:Coach|Client:{Email,Password,FullName}`. `appsettings*.json` placeholders empty. API project includes `UserSecretsId`.
- **Files (key):** seeder, `Program.cs`, `InfrastructureServiceCollectionExtensions.cs`, `appsettings*.json`, `ShihabShaaban.API.csproj`, `backend/README.md`, `README.md`, `e2e/helpers.ts`, `e2e/task17.spec.ts`, `backend/tests/.../DevelopmentAccountSeederTests.cs`.
- **Verification (checkpoint):** `dotnet build` 0 errors (existing NuGet advisories only); `dotnet test --no-build` 10/10; frontend typecheck/lint/build pass; migrations up to date (no new migration); seeder run twice created then skipped both without password reset/duplicates. DB/live checks: 3 users total, 1 ClientProfile for `client@shihab.local`, ContactMessages 0; both logins 200; `/api/v1/auth/me` role-correct 200; coach inbox endpoints 200 for coach and 403 for client; both logouts 204 and refresh-after-logout 401; E2E 6/6 pass.
- **Caveats:** secrets are local-machine user-secrets; changing secrets does not reset existing DB passwords by design. Backend was left running at `http://localhost:5180` during the recorded session (may need restart). 

## Historical gaps summary
- Missing reports: Tasks 01–04, 13–16.
- Missing original roadmap document for Tasks 18–26 in workspace.
- Existing evidence is sufficient to document current implementation and Tasks 05–12, 17, 17.1 accurately.

## Task (unnumbered in reports) — Client Management System
- **Status:** IMPLEMENTED & VERIFIED (local dev).
- **Objective:** implement complete, secure, coach-managed client management (frontend + backend + DB/auth integration) with verified dev test accounts.
- **Implemented:** Coach-only client management API (`/api/v1/coach/clients` list/get/create/update/status), client DTOs/service/controller/DI, JWT OnTokenValidated inactive-user rejection, coach clients list page + client profile page (search/filter/pagination/create/edit/status), EN/AR i18n, unit tests.
- **Files (key):** `backend/src/ShihabShaaban.Application/DTOs/Clients/ClientDtos.cs`, `IClientManagementService.cs`, `ClientManagementService.cs`, `CoachClientsController.cs`, `Program.cs` (JWT active-user check), `InfrastructureServiceCollectionExtensions.cs`, `backend/tests/ShihabShaaban.UnitTests/ClientManagementServiceTests.cs`, `src/features/clients/{types,api}.ts`, `src/pages/coach/CoachClientsPage.tsx`, `src/pages/coach/CoachClientProfilePage.tsx`, `src/routes/coachRoutes.tsx`, `src/i18n/locales/en.ts`, `src/i18n/locales/ar.ts`.
- **Verification:** `npm run typecheck` PASS; `npm run lint` PASS; `npm run build` PASS (chunk-size warning pre-existing). `dotnet build backend/ShihabShaaban.slnx` PASS (0 errors, existing NuGet advisories only). `dotnet test backend/ShihabShaaban.slnx` PASS (16/16). Local API verification PASS: coach/client login, client blocked from coach clients endpoint (403), coach create/update/deactivate/reactivate, created client login, deactivated client login blocked (401), duplicate email blocked (409).
- **Caveats:** no new DB migration (existing schema sufficient); no Playwright spec added for client management; temporary password shown once in UI after creation (not returned by API); NuGet advisories remain unresolved.
- **Report:** `docs/reports/TASK_CLIENT_MANAGEMENT_IMPLEMENTATION_REPORT.md`.

## Phase 1 — Client Foundation (2026-12-20)
- **Status:** COMPLETED WITH CAVEATS. Implemented and locally verified; left uncommitted. E2E written but not executed in this environment.
- **Objective:** extend the real client profile for coaching context, add self-service password change and coach-forced reset, and allow safe prefill from contact messages without adding registration, payments, fake content, or body-measurement tracking.
- **Requirements/constraints honored:** single coach; no public registration; no payment gateway; no fake data/images; EN default LTR + AR RTL via `shihab-language`; no public-page redesign; one additive migration only; all new `ClientProfile` fields nullable; no weight/other body measurements; `CoachNotes` coach-only and never in client DTOs/endpoints; clients cannot edit Email/Role/IsActive/CoachNotes/CreatedAt; production config/db secrets untouched; no package upgrades; no commit/push.
- **Implemented (backend):** enums for goal/experience/training location stored as strings; extended nullable `ClientProfile`; `User.MustChangePassword`; EF string enum conversion, decimal precision and max lengths; SQL check constraints; additive migration `20261220115711_Phase1ClientProfileAndPasswordPolicy`; generated `backend/migrations-sql/phase1.sql`; `GET/PUT /api/v1/client/profile`; `POST /api/v1/auth/change-password` with current-password verification, 8–128 length rule, same-password rejection, `MustChangePassword` clearing, other-token revocation, 204, login-like rate limit and no password logging; `POST /api/v1/coach/clients/{id}/reset-password` (CoachOnly, strong temporary password, all tokens revoked, returned once, rate-limited); `AuthUserDto.MustChangePassword`; duplicate-email 409 handling unchanged in schema terms.
- **Implemented (frontend):** editable `/client/profile`; standalone `/change-password`; `MustChangePasswordGuard` for all routes except `/change-password`; coach create/edit grouped forms with range/enum validation and duplicate-email 409 handling; coach reset confirmation + one-time result dialog with copy and WhatsApp link without password in URL; contact-inbox “Create client from this message” prefill using query params; shared `src/features/clients/profileForm.ts`; EN/AR strings.
- **Files (key):** `backend/src/ShihabShaaban.Domain/Entities/ClientProfile.cs`, `User.cs`, `backend/src/ShihabShaaban.Domain/Enums/ClientProfileEnums.cs`, `ClientDtos.cs`, `AuthDtos.cs`, `AuthController.cs`, `ClientDashboardController.cs`, `CoachClientsController.cs`, `AuthService.cs`, `ClientManagementService.cs`, migration + designer + snapshot, `backend/tests/ShihabShaaban.UnitTests/Phase1ServiceTests.cs`, `src/features/client/{types,api}.ts`, `src/features/clients/{types,api,profileForm}.ts`, `src/features/auth/{types,api,AuthProvider}.tsx`, `src/routes/AppRoutes.tsx`, `src/routes/routePaths.ts`, `src/routes/guards/MustChangePasswordGuard.tsx`, `src/pages/public/ChangePasswordPage.tsx`, `src/pages/client/ClientProfilePage.tsx`, `src/pages/coach/CoachClientsPage.tsx`, `src/pages/coach/CoachClientProfilePage.tsx`, `src/pages/coach/CoachContactInboxPage.tsx`, `src/i18n/locales/{en,ar}.ts`, `src/i18n/locales/pages/{en,ar}.ts`, `e2e/phase1.spec.ts`.
- **Verification:** frontend typecheck/lint/build PASS; backend build PASS (8 warnings, all existing NuGet advisories; 0 errors); backend tests 36/36 PASS; idempotent SQL reviewed and run against fresh and populated LocalDB databases; fresh result `1 10 10 5 1`, populated result `1 1 1 1 1 5`, rerun clean. Playwright discovery lists 2 tests in `e2e/phase1.spec.ts`; execution not performed here. No production DB/config touched. No commit/push.
- **Caveats/blockers:** `e2e/phase1.spec.ts` not run because local backend health was unavailable and `E2E_API_BASE_URL`/`E2E_COACH_EMAIL`/`E2E_COACH_PASSWORD` were missing; spec refuses non-local API URLs. Dashboard completion remains the original five fields. SQL must be published before the backend; owner steps are in `docs/PRODUCTION_MIGRATIONS.md`.
- **Report:** `docs/reports/PHASE1_CLIENT_FOUNDATION_REPORT.md`.


## Phase 1 — QA fixes (post-QA)
- **Status:** FIXED & LOCALLY VERIFIED (uncommitted). No new migration.
- **Root causes (proven):**
  1. **400 on all-field create/profile PUT:** MVC controller JSON options (`AddControllers().AddJsonOptions`) were not using the same settings as minimal API; they lacked `JsonStringEnumConverter(allowIntegerValues:false)` and empty-string handling. Real 400 body showed `$.experienceLevel` / `$.trainingLocation` JSON conversion failures. Also `DateOnly?`/numeric empty strings could fail binding.
  2. **Forced password change bypass on newly created clients:** `ClientManagementService.CreateClientAsync` set `MustChangePassword=false` (reset path already set true). The guard/auth plumbing (`mustChangePassword` in login/refresh/me DTO+frontend state, `MustChangePasswordGuard` blocking protected routes except `/change-password`) was already present.
  3. **WhatsApp field mapping:** frontend sends `whatsappNumber` but .NET default camelCase for CLR name `WhatsAppNumber` serializes as `whatsAppNumber` (capital A), so WhatsApp was dropped/mismatched. Fixed with explicit `[JsonPropertyName(\"whatsappNumber\")]`.
- **Fixes:** shared `ApiJsonOptions.Configure` (camelCase, case-insensitive, `EmptyStringToNullConverterFactory` for nullable value types only, string enums) applied to MVC + minimal API; `ValidationProblemFactory` returns field-level `ProblemDetails.errors` (camelCase keys); coach/client controllers return field errors (including duplicate-email -> `errors.email`); client create sets `MustChangePassword=true`; frontend maps server field errors next to inputs; change-password page has logout action for forced flow; DTO WhatsApp JSON name pinned to `whatsappNumber`.
- **Verification (real):** `npm run typecheck` PASS; `npm run lint` PASS; `npm run build` PASS (chunk warning only); `dotnet build backend/ShihabShaaban.slnx -c Release` PASS (0 errors, existing NuGet/CS0105 warnings); `dotnet test backend/ShihabShaaban.slnx -c Release` PASS (39/39). Real HTTP (local Release API + LocalDB): all-field create=201, empty-string-optional create=201 (nulls), invalid range=400 with `errors.HeightCm,TrainingDaysPerWeek`, client login `mustChangePassword=true`, change-password=204, profile PUT=200 (height 172.25 / goal MuscleGain / level Intermediate / location Both / days 4), me after change `mustChangePassword=false`. Playwright `e2e/phase1.spec.ts` (real localhost, workers=1) PASS 4/4 after fixing a test-side refresh-token rotation issue that invalidated the browser session.
- **Caveats:** no new migration; no production config touched. Existing LocalDB client rows created before this fix may have `MustChangePassword=0` (see report for safe one-line SQL). E2E helper script: `C:\Users\AIA\AppData\Local\Temp\opencode\with-e2e-env.ps1`.

## Phase 2 — Subscriptions and Manual Payments (2026-12-21)
- **Status:** COMPLETED WITH CAVEATS. Implemented and locally verified; left uncommitted.
- **Objective:** coach-managed subscription plans, client subscriptions, manual EGP payments, summary/CSV export, and a client-facing subscription view without any payment gateway, public pricing, or public registration.
- **Implemented (backend):** `SubscriptionPlan`, `Subscription`, `Payment` entities/enums/EF configuration; `IEgyptClock`/`EgyptClock`; `ISubscriptionService`/`SubscriptionService`; coach and client controllers; CSV injection protection; DTO isolation of coach notes and cancelled payments.
- **Implemented (frontend):** coach plans/subscriptions/payments/overview/client-profile sections; client subscription view and WhatsApp messages; `phase2` EN/AR namespace.
- **Migration/SQL:** `20261221080410_Phase2SubscriptionsAndPayments`; `backend/migrations-sql/phase2.sql` + `phase2_console.sql`; `docs/PRODUCTION_MIGRATIONS.md` Phase 2 section.
- **Verification:** backend build PASS (0 errors), backend tests 58/58, frontend typecheck/lint/build PASS, E2E 12/12 (2 phase2 + 4 phase1 + 6 task17), live auth matrix PASS.
- **Caveats:** production not tested; existing NuGet advisories; uncommitted.
- **Report:** `docs/reports/PHASE2_SUBSCRIPTIONS_PAYMENTS_REPORT.md`.

## Phase 3 — Workout Library / Templates / Client Plans / Logs (2026-12-22, backend only)
- **Status:** COMPLETED WITH CAVEATS. Backend + DB implemented and locally verified; **UI not started**; left uncommitted.
- **Objective:** internal-only coach workout library, templates, client plans, session/set logging and progress, with guaranteed protection of training history and no public exposure.
- **Requirements/constraints honored:** single coach; EN default + AR RTL / `shihab-language` preserved (no frontend changes); no public/anonymous Phase 3 endpoint or page; no fake data, package upgrades, commit/push, or production/config access; one additive migration on top of Phase 2 baseline.
- **Data-safety design:** `IsRemoved`/`RemovedAtUtc` soft-removal on `ClientWorkoutDay`/`ClientWorkoutDayExercise`; FK delete behavior changed from CASCADE to NO_ACTION on `ClientWorkoutDays -> ClientWorkoutPlans` and `ClientWorkoutDayExercises -> ClientWorkoutDays`, keeping CASCADE only for pure template children and `WorkoutSetLogs -> WorkoutSessions` (verified from real LocalDB `sys.foreign_keys`: 3 CASCADE, 10 NO_ACTION). History-free rows hard-delete; rows with history soft-remove; removed/archived-plan logging blocked; completed-session edits limited to the same Egypt day; one session per client/day/date; template edit in-place under transaction; bulk add counts whitespace/duplicates as skipped with max 100 non-empty names.
- **Implemented (backend):** 9 new entities + configurations + DbSets + 28 protected endpoints; `IWorkoutService`/`WorkoutService`; DTOs; tests `Phase3WorkoutRulesTests.cs`, `Phase3WorkoutServiceTests.cs` (12), `Phase3DtoContractTests.cs`, `Phase3AuthorizationMatrixTests.cs`, `Phase3SqlConstraintTests.cs` (real LocalDB filtered unique active-plan index).
- **Migration/SQL:** approved additive migration `20261222070159_Phase3WorkoutLibraryAndPlans`; generated/verified `backend/migrations-sql/phase3.sql`, `phase3_console.sql` (`GO=0`, `SET XACT_ABORT ON;`, 1 transaction, 3 CASCADE, 10 NO ACTION), and `docs/PRODUCTION_MIGRATIONS.md` Phase 3 section.
- **Verification (real):** `dotnet build backend/ShihabShaaban.slnx -c Release --nologo` PASS (`0 Error(s)`, 20 known NuGet warnings); `dotnet test backend/ShihabShaaban.slnx -c Release --nologo` PASS (`Failed: 0, Passed: 139, Skipped: 0, Total: 139`); SQL applied to fresh and Phase1+2 LocalDB (4 migrations, 9 new tables, idempotent rerun); live Local API (`ShihabShaaban_Phase3LiveCheck`) Swagger 28 endpoints and 28/28 auth matrix (anonymous `401`, wrong role `403`, correct role `200`/`201`, 0 validation errors). Temporary API stopped and check DB dropped.
- **Caveats:** no UI/i18n for Phase 3; production untouched and untested; migration was regenerated so any local DB that applied the old migration name must be dropped/recreated before reapplying; 20 known NuGet advisories; `auth-login` rate limit 10/10min/IP resets on API restart.
- **Report:** `docs/reports/PHASE3_WORKOUTS_REPORT.md`.

## Phase 3 M5 — Final Round + Starter Library S1–S5 (2026-12-24)
- **Status:** COMPLETED & LOCALLY VERIFIED (uncommitted/unpushed; production untouched).
- **M1 (login flake root cause):** proven in-memory fixed-window IP-partitioned `auth-login` (10/10 min) and `auth-refresh` (30/10 min) exhaustion across repeated localhost E2E runs (`429` in Playwright traces); CORS preflight, Vite (no `/api` proxy), forwarded headers, and leftover processes ruled out. Secondary issue: aborting an in-flight single-use refresh rotation via `page.reload()` invalidates the token. Fix: Development-only headroom (`auth-login` 200, `auth-refresh` 600) in `Program.cs`, Production unchanged; E2E waits for `networkidle` before reload/navigation. Documented in `docs/TESTING_AND_QA.md`.
- **M2 (`e2e/phase3.spec.ts`):** 4/4 PASS covering S1–S4 and M3/M4/M5 (starter import idempotency, builder inline create + global video-link edit + server error, template reorder persistence, client phone viewport isolation + autosave + session completion + history/chart, deep links, role guards, Arabic/RTL, authorization matrix, second-client isolation). Re-ran `phase1` (4/4), `phase2` (2/2), `task17` (6/6) — 16/16 total.
- **M3 (bundle splitting):** `lazyPage` + accessible `RouteFallback` for all coach/client area pages; main chunk `1,014.73 kB` (gzip `254.32 kB`) → `640.71 kB` (gzip `169.30 kB`); lazy recharts and `ppl.json` chunks remain; public routes/guards/i18n unchanged.
- **M4/M5 (verification & production readiness):** `npm run typecheck`, `lint`, `build`, `validate:starter-pack`, `dotnet build -c Release`, `dotnet test -c Release` (146/146), all four Playwright specs; `phase3_console.sql` constraints, approved migration id only, no real production credentials in docs, no sensitive/temp files in `git status`, 28/28 Phase 3 routes `401` anonymous.
- **S1–S5 (Starter Library):** faster builder video-link flow (inline create, per-row external link + global-edit warning/dialog, shared `ExerciseFormFields`); `ppl.json` (37 real EN+AR exercises, 2 PPL templates, 37/37 oembed-verified YouTube links, 0 fallbacks); coach-only lazy idempotent `StarterLibraryDialog`; `scripts/validate-starter-pack.mjs` + `npm run validate:starter-pack`; `docs/STARTER_LIBRARY.md` with full review table and production import steps. No backend or schema change; no automatic import in seeders/migrations/app start/tests.
- **Documentation:** finalized `docs/reports/PHASE3_WORKOUTS_REPORT.md`, `PROJECT_CONTEXT.md`, `docs/CURRENT_PROJECT_STATUS.md`, `docs/ROUTES_AND_PAGES.md` (fixed `POST /api/v1/client/workout/sessions` and `GET /api/v1/coach/clients/{clientId}/exercise-progress`), `docs/TESTING_AND_QA.md`, `docs/BACKEND_AND_DATABASE.md`, `docs/PRODUCTION_MIGRATIONS.md`, `docs/STARTER_LIBRARY.md`; fixed real `U+FFFD` mojibake in `docs/BACKEND_AND_DATABASE.md` and `docs/TASK_HISTORY.md` plus 4 pre-existing `â€` sequences in `src/i18n/locales/en.ts`; final mojibake scan 0 lines.
- **Caveats:** production deployment and coach-reviewed production import remain to be done by the owner; 21 NuGet advisories and the pre-existing >500 kB lazy-chunk warning remain; no commit/push.
