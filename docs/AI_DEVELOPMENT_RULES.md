# AI DEVELOPMENT RULES — READ BEFORE MODIFYING CODE

## Mandatory pre-work
- Read `PROJECT_CONTEXT.md` first, then the relevant docs in `docs/`.
- Inspect existing implementation before changing anything. Do not assume placeholders or missing features.
- Check current route/component/service/config behavior and reuse existing patterns.
- Confirm the task scope. If the request is ambiguous, make the smallest safe assumption and document it.

## Project constraints (must not change)
- **Single coach only:** Shihab Shaaban. No multi-coach SaaS, no coach marketplace, no tenant model.
- **No public registration.** Coach creates/manages client accounts (when implemented).
- **No payment gateway.** Payments/contact conversion go through WhatsApp.
- **No public fitness calculators.** If calculators are ever added, they belong to the private portal only.
- **No fake client photos, no placeholder client images presented as real, no fabricated testimonials/results/prices/business facts.**
- **English default, Arabic supported.** Preserve `shihab-language` localStorage key, EN LTR / AR RTL behavior.
- **EGP is default currency.**
- **Brand identity is fixed** unless explicitly tasked: deep black `#101010`, charcoal `#2A2A2A`, performance red `#D62828`, off-white `#F5F5F5`; Montserrat/Cairo; premium dark performance style.

## Implementation rules
- Preserve Tasks 01–17.1 behavior unless the task explicitly targets them.
- Do not redesign completed sections/pages without an explicit task.
- Do not modify unrelated pages/features.
- Reuse existing components, layouts, route patterns, hooks, i18n namespaces, and token utilities.
- Avoid unnecessary dependencies.
- Keep code TypeScript-safe and consistent with existing structure/naming.
- Keep frontend API access in the existing client pattern (`src/lib/api/client.ts`) unless a task requires a justified refactor.
- For backend changes, follow existing layering: Domain -> Application -> Infrastructure -> API.

## Security and data rules
- Never weaken server-side authorization. UI guards are not sufficient.
- Protect coach-only endpoints with `CoachOnly`; protect client-owned data with ownership checks (no IDOR).
- Do not expose secrets, password hashes, refresh tokens, or private credentials in API responses/logs/docs.
- Keep DevelopmentAccountSeeder Development-only and idempotent; never reset existing passwords.
- Never hardcode real passwords/production credentials; use User Secrets/env vars.
- Do not add public privileged-account creation endpoints.

## UX/content rules
- Preserve responsive behavior (mobile/tablet/desktop).
- Preserve accessibility: labels, focus-visible, keyboard support, semantics, ARIA where needed.
- Keep bilingual parity; user-facing strings go through i18n.
- Use logical CSS properties/classes for RTL safety (`start/end/ps/pe/ms/me`).
- Empty states must be honest when real data is unavailable.

## Auth/session rule
- Current SPA auth uses localStorage access/refresh tokens with single-flight refresh and one retry on 401.
- Do not switch to HttpOnly refresh cookies without coordinated CORS, CSRF, same-site, HTTPS, and frontend/backend contract changes.

## Verification before handoff
Run relevant checks after changes:
```bash
npm run typecheck
npm run lint
npm run build
cd backend && dotnet build && dotnet test
```
Run Playwright/E2E when auth/contact/protected-flow behavior is affected (requires running backend and `E2E_*` secrets).

## Required handoff/report
After each task, provide a detailed report including:
- objective/scope
- files changed
- decisions/tradeoffs
- verification commands and results
- caveats/blockers
- confirmation that unrelated features were not modified/regressed (as applicable)

## When uncertain
- Prefer evidence from code over assumptions.
- If a task/report is missing, mark it unverifiable.
- Do not invent historical details, roadmap items, credentials, clients, testimonials, or business metrics.