# Business Requirements

This document records business requirements and locked decisions. These are constraints for future development.

## Locked business decisions
| Decision | Status | Implementation note |
|---|---|---|
| Single coach only (Shihab Shaaban) | Locked | Entire product copy/structure is coach-centric; no tenant/coach model exists. |
| No multi-coach SaaS expansion | Locked | Do not add coach entities, coach onboarding, marketplace, or multi-tenant features. |
| Public client registration is disabled | Locked | No register/signup endpoint or UI. `/login` exists for existing accounts only. |
| Coach creates and manages client accounts | Locked (planned) | Development seeder creates a dev client only in Development; no coach-facing client CRUD yet. |
| Payments handled through WhatsApp | Locked | WhatsApp CTA/link uses `brand.whatsappNumber` (`+201024820805`). |
| No payment gateway | Locked | No Stripe/paymob/payment API; pricing has no checkout. |
| No public fitness calculators | Locked | No calculator routes/pages. If calculators are added later, they belong to private portal only. |
| English is default language | Locked | `DEFAULT_LOCALE='en'`, first visit resolves to English; browser language not used. |
| Arabic uses RTL, English uses LTR | Locked | `applyDocumentLanguage()` sets `html.lang` and `html.dir`; logical CSS utilities used. |
| EGP is default currency | Locked | `formatCurrency` defaults to EGP; pricing content is EGP-oriented but prices are currently `null`. |
| Language preference key | Locked | `localStorage` key: `shihab-language` (`src/i18n/locale.ts`). |
| No fake client photos / no placeholder client images presented as real | Locked | Transformation/testimonial records are empty by design; image registries use `src: null` for missing assets. |
| Coach will add real clients and Before/After photos later | Locked (future) | Data models include consent/publication fields; galleries render empty states until approved records exist. |

## Product requirements

### Public website
- Premium dark coaching brand experience.
- Public pages: Home, About, Services, Programs, Transformations, Testimonials, Pricing, Contact.
- Contact form must submit real inquiries to backend.
- WhatsApp conversion path must be available.
- No invented client results, testimonials, prices, or business facts.

### Authentication / access
- Existing users can log in.
- Role-based access: Coach and Client.
- Coach area protected by UI guard and server-side `CoachOnly` policy.
- Client area protected by UI guard and role check; server-side `ClientOnly` policy exists.
- No public registration.

### Coach capabilities (current + required direction)
- Current: dashboard overview summary, contact inbox list/detail/search/filter/sort/pagination/status update.
- Required direction: manage clients, assessments, workouts, nutrition, progress, subscriptions/payments records (manual/WhatsApp context), settings.
- All sensitive data actions must be server-authorized.

### Client capabilities (required direction)
- Private portal for own assessment, workout, nutrition, water, progress, check-ins, subscription, profile.
- Future client-specific endpoints must enforce ownership checks (no IDOR) — noted in backend README.

### Data/content integrity
- Never fabricate business facts (years, certifications, counts, locations, prices, durations, results) unless verified.
- Transformation/testimonial publication requires explicit approval/consent model (already represented in frontend data types).
- Dev/test seed data must be clearly development-only and non-production.

## Non-functional requirements
- Responsive behavior across mobile/tablet/desktop.
- Accessible semantics: labels, focus-visible, keyboard support, ARIA where appropriate.
- Bilingual UX parity (EN/AR) with no key leakage.
- Safe auth/session handling; do not weaken authorization.
- Keep frontend/backend contracts explicit (`/api/v1/*`).

## Explicit out-of-scope (unless separately tasked)
- Multi-coach/SaaS features.
- Public registration.
- Payment gateway integration.
- Public calculators.
- Real file-upload/media pipeline.
- Production cookie-auth migration (needs coordinated design).
- Invented marketing/portfolio data.