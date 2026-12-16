# Tasks 09–12 — Combined Pre-Implementation Audit

Status: **COMPLETE — implementation may begin**
Date: 2026-12-13
Scope: Public Services, Programs, Transformations, Testimonials, and Pricing pages, plus the shared image architecture and transformation/testimonial data contracts.
Boundary: No backend, no database, no coach-dashboard CRUD, no invented business facts, prices, clients, or photographs.

## 1. Existing foundations inspected

### Routing

- `src/routes/AppRoutes.tsx` mounts `PublicLayout` for `publicRoutes`, `/login` separately, coach/client route trees behind `ProtectedRoute`, a dev-only `/dev/components`, and a catch-all 404.
- `src/routes/publicRoutes.tsx` currently renders:
  - `/` → `HomePage` (complete)
  - `/about` → `AboutPage` (complete)
  - `/services`, `/programs`, `/transformations`, `/testimonials`, `/pricing`, `/contact` → `placeholderRoute(...)`
- `src/routes/routePaths.ts` already publishes every path required by this batch. No path changes are needed.
- `src/routes/placeholderRoute.tsx` remains needed for `/contact`.

### Public layout and navigation

- `src/layouts/public/PublicLayout.tsx` supplies navbar, routed `<main>`, and footer.
- `src/components/common/public/publicNavigation.ts` already links to all five target routes, so replacing placeholders requires no navigation edits.
- `PublicNavbar`, `PublicMobileMenu`, and `PublicFooter` are complete and stable.

### Design system

- Tokens come from `src/config/brand.ts` and are published as CSS variables at startup.
- Tailwind CSS 4 `@theme inline` in `src/styles/index.css` exposes `brand-*` utilities, typography, radii, and shadows.
- Existing public pages use the dark editorial composition: rounded cards, subtle borders, red accent rules, overline eyebrows, restrained surfaces.
- Reusable primitives exist in `src/components/ui`: `EmptyState`, `Badge`, `Card`, `Button`, etc.
- Public pages use `WhatsAppLink` with messages from translations and a centralized number in `src/config/whatsapp.ts`.

### Page patterns

- `HomePage` and `AboutPage` compose focused section components from a page-local folder.
- `AboutPage` demonstrates the established content-module pattern: typed data objects in `aboutContent.ts`, translation keys for all user-facing strings, and reserved image contracts in `aboutContent.types.ts`.
- `useDocumentMetadata({ title, description })` sets route metadata and restores brand defaults on unmount.
- `AboutSectionHeading` and `HomeSectionHeading` both encode the editorial heading language; neither is generic enough to reuse directly without coupling a new page to the About/Home folders.

### Localization

- Ten namespaces exist: `translation`, `common`, `navigation`, `language`, `brand`, `ui`, `public`, `coach`, `client`.
- `en.ts` and `ar.ts` are complete mirrors for existing keys.
- `useTranslation('public')` is the convention for public page copy.
- The `public.services` object already contains six flat service labels used by the footer. New Services page copy must not overwrite those keys.
- Adding a dedicated `pages` namespace is the cleanest way to keep five new page bundles separate from shared shell copy while reusing the existing i18next resource merge.

### Assets

- `public/images` currently contains only `coach/`, `exercises/`, `transformations/`, and `logo/`, all with `.gitkeep`.
- No `<img>` source exists in the application; completed pages use CSS-only placeholder compositions.
- No image request can currently 404 because no page references an image path.

### Data, auth, backend

- `src/features` contains auth contracts plus empty placeholders for assessments, clients, nutrition, progress, subscriptions, and workouts.
- No transformation or testimonial module exists.
- No backend, API client, or mock business data exists.
- Auth is deny-by-default and no provider is mounted; this does not affect public pages.

## 2. Capability gaps this batch must close

| Gap | Required action |
| --- | --- |
| Five linked public routes are placeholders | Implement real pages and route them |
| No shared reserved-image component outside Home/About | Add a centralized image registry and reusable media frame |
| No comparison interaction | Build an accessible draggable before/after slider |
| No horizontal gallery | Build a draggable, scroll-snapping gallery with keyboard-accessible controls |
| No transformation data contract | Define typed records covering labels, images, description, duration/date, publication, and consent |
| No testimonial data contract | Define typed records with quote, optional photo, optional rating, publication, and consent |
| No pricing configuration | Define packages/features/comparison/FAQ data with nullable prices |
| No program content model | Define four configurable program categories |
| No empty states for client content | Provide professional empty states that never fabricate clients |
| Locale namespace for new copy | Add a `pages` namespace in EN and AR with enforced key parity |

## 3. Constraints carried into implementation

1. Preserve Tasks 01–08 without redesigning Home or About.
2. Use only existing dependencies; no new packages.
3. No backend, database, upload, or coach-dashboard CRUD.
4. No stock, generated, random, or substituted photography.
5. No invented testimonials, client identities, transformation results, prices, discounts, durations, guarantees, or medical claims.
6. All user-facing copy must exist in both `en` and `ar`, with matching keys.
7. All new pages must be responsive, RTL-safe, and metadata-aware.
8. All CTAs must reach WhatsApp or an existing route; no dead controls.
9. Image slots must preserve aspect ratios and avoid broken network requests until files exist.

## 4. Proposed architecture

### Shared media layer

- `src/types/media.ts` — media aspect/artwork/asset contracts.
- `src/config/imageAssets.ts` — one centralized registry with `src: null` until real photographs exist.
- `src/components/common/public/MediaFrame.tsx` — aspect-controlled frame that renders an `<img>` when `src` is set, otherwise an elegant reserved-media composition.

### Shared public components

- `PageHero` — consistent editorial hero with optional media slot.
- `PageSectionHeading` — RTL-aware section heading.
- `PageCTA` — consistent WhatsApp conversion block.
- `BeforeAfterSlider` — pointer, touch, and keyboard comparison.
- `TransformationGallery` — horizontal draggable gallery plus empty state.

### Feature data modules

- `src/features/transformations` — record types, published record source (empty), and dev-only preview records.
- `src/features/testimonials` — record types and published source (empty).
- `src/pages/public/pricing/pricingContent.ts` — packages, comparison matrix, included items, formats, FAQ.
- `src/pages/public/programs/programsContent.ts` — four program categories.
- `src/pages/public/services/servicesContent.ts` — four services, process, formats, audience.

### Localization

- New `pages` namespace under `src/i18n/locales/pages/` for EN and AR.
- Arabic bundle typed against the English bundle shape so missing keys fail at compile time.

### Routes and dev preview

- Replace five placeholders in `publicRoutes.tsx`.
- Keep `/contact` as the only remaining public placeholder.
- Add a development-only transformation preview route next to the existing component showcase, tree-shaken from production, to exercise multiple records and the slider without publishing fake clients.

## 5. Risks and mitigations

| Risk | Mitigation |
| --- | --- |
| Gallery drag conflicts with comparison drag | Comparison surface opts out of gallery drag via `data-no-drag`; touch uses `pan-y`; gallery swipe remains available from card body and gaps; arrow buttons always work |
| RTL scroll direction differs across browsers | Arrow controls use direction-aware `scrollBy`; comparison uses physical left/right for predictable imagery |
| Translation key drift | Arabic bundle is compile-time typed against the English bundle |
| Prices unavailable | Every package uses `priceEgp: null` and the shared "Contact for pricing" treatment |
| Fake client content | Published transformation and testimonial sources are empty arrays; preview data is dev-only and explicitly labelled |
| Repetitive imagery | Registry gives each section a distinct asset slot and no page reuses the same coach photograph without intent |

## 6. Acceptance surface

- Five real public pages plus unchanged Home/About.
- Services: hero, four services, process, online/offline formats, audience, CTA.
- Programs: hero, categories, details, audience, process, benefits, CTA.
- Transformations: hero, gallery with before/after, empty state, publication/consent standards, CTA.
- Testimonials: hero, standards, reusable cards/empty state, CTA.
- Pricing: hero, packages, comparison, included items, online/offline options, FAQ, CTA.
- Typecheck, lint, and production build pass.
- Browser QA at 360, 390, 768, 1024, and 1440 px in EN/LTR and AR/RTL.
- No horizontal overflow, console errors, broken asset requests, or regressions on Home/About.
