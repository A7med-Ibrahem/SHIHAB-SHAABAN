# Roadmap

## Evidence status
A Task 18–26 roadmap file/document was **not found** in the workspace (`docs/`, `README.md`, `backend/README.md`, reports searched). Because the instruction requires not inventing missing task details, the original roadmap cannot be reconstructed here.

**Original roadmap (Tasks 18 onward through Task 26):** MISSING / NOT FOUND IN WORKSPACE.

## What must be preserved
- Tasks 01–17.1 behavior and constraints.
- All locked business rules (single coach, no public registration, no payment gateway, no fake client data/images, WhatsApp payments, EN default/AR RTL/EGP).
- No redesign of completed public pages without explicit task.

## Recommended next tasks (proposed, evidence-based — not original roadmap)
These are proposed next steps inferred from actual gaps. Confirm scope before implementation.

| Proposed ID | Task | Objective | Dependencies | Key deliverables | Acceptance criteria (high level) | Status |
|---|---|---|---|---|---|---|
| P-18A | Dependency/security maintenance | Resolve known NuGet advisories safely | None | Updated packages or documented risk acceptance; passing build/tests | `dotnet build/test` pass; no regression in auth/contact flows | Pending |
| P-18B | Auth hardening design (cookie migration) | Design HttpOnly secure refresh-cookie migration | P-18A optional; security review | ADR/design doc covering CORS, CSRF, same-site, HTTPS, origin, frontend changes | Approved design; no partial insecure rollout | Blocked/Pending decision |
| P-19 | Coach client management (MVP) | Let coach create/manage client accounts/profiles | Task 17.1 foundation | Domain/Application/API endpoints + coach UI for client list/create/edit/disable; ownership-safe model | No public registration; server-side CoachOnly; no password leaks; tests | Implemented (local, 2026-12-16) - see report/caveats |
| P-20 | Client portal profile/assessment foundation | Real client profile/assessment flows | P-19 | Client-specific endpoints with ownership checks; client pages replace placeholders | Client can access only own data; 403/404 on others | Pending |
| P-21 | Workout management | Coach workout templates/assignment; client workout view | P-19/P-20 | Workout entities/migrations/API/UI | Authorized, validated, no fake data | Pending |
| P-22 | Nutrition management | Coach nutrition plans; client nutrition view | P-19/P-20 | Nutrition entities/migrations/API/UI | Authorized, validated | Pending |
| P-23 | Progress tracking & check-ins | Client progress metrics/check-ins; coach review | P-19/P-20 | Progress entities/migrations/API/UI; charts where useful | Ownership enforced; real data only | Pending |
| P-24 | Media uploads (before/after, exercise/program assets) | Safe file upload/storage | P-19 + storage decision | Upload API/storage/metadata/authorization; coach moderation/consent workflow | No public unsafe upload; consent/publication rules enforced | Pending |
| P-25 | Transformations/testimonials CMS integration | Replace static empty arrays with coach-managed approved records | P-24 or admin data path | Backend records + coach management + public read-only published feed | No fake records; consent required for publish | Pending |
| P-26 | Subscriptions/payments records (manual/WhatsApp) | Track manual subscription/payment state | P-19 | Backend/UI records; WhatsApp workflow support | No payment gateway; clear manual status model | Pending |

## Proposed sequencing (recommended)
1. P-18A dependency review (small, low-risk maintenance).
2. Confirm original roadmap with product owner.
3. P-19 client management MVP (unlocks most portal features).
4. P-20–P-23 by business priority.
5. P-24/P-25 media pipeline after consent/storage rules are defined.
6. P-18B cookie migration as dedicated security task.

## Notes
- Do not treat this proposed list as a replacement for the original Task 18–26 roadmap.
- If the original roadmap is recovered, add it above this section as "Original roadmap (preserved)" and keep proposals separate.