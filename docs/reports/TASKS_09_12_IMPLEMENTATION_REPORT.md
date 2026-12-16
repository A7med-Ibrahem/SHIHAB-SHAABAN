# Tasks 09–12 — Implementation Report

Status: **IMPLEMENTATION COMPLETE — acceptance criteria met within the frontend-only scope**
Date: 2026-12-14
Scope: Public Services, Programs, Transformations, Testimonials, and Pricing pages; shared reserved-image architecture; before/after gallery and comparison; bilingual page content; QA and evidence.
Boundary preserved: no backend, no database, no coach-dashboard CRUD, no payments, and no invented business facts, clients, reviews, prices, durations, results, or medical claims.

---

## 1. Summary

Five linked public routes that previously rendered placeholders now render complete editorial pages:

| Route | Page | Sections |
| --- | --- | --- |
| `/services` | Services | Hero, four offerings, process, online/offline formats, audience, CTA |
| `/programs` | Programs | Hero, categories, program details, process, benefits, CTA |
| `/transformations` | Transformations | Hero, gallery with before/after comparison, publication standards, CTA |
| `/testimonials` | Testimonials | Hero, testimonial standards, approved list/empty state, CTA |
| `/pricing` | Pricing | Hero, packages, comparison table, included items, formats, FAQ, CTA |

All pages reuse the existing public shell, brand tokens, typography, `WhatsAppLink`, `useDocumentMetadata`, and i18next setup. Home and About were not redesigned, and no dependency was installed.

The production transformation and testimonial collections are intentionally empty. The gallery, comparison slider, cards, filters, and empty states are fully implemented and were exercised with development-only fixtures that are excluded from production builds.

---

## 2. Scope and preserved boundaries

- Preserved Tasks 01–08, including the Home and About pages, public navbar, mobile menu, footer, language switcher, auth guards, coach area, client area, and route paths.
- Replaced only the five target placeholders in `publicRoutes.tsx`; `/contact` remains the single public placeholder.
- No changes to package dependencies, lockfile, auth flow, backend clients, or business configuration beyond the reserved image metadata and favicon fix documented below.
- No stock, generated, random, or substituted photography is used.
- No fabricated testimonial, client identity, transformation outcome, price, discount, duration, guarantee, availability claim, or medical claim is published.
- Every new control reaches WhatsApp, an existing route, or an in-page section. No dead-looking controls remain.
- Every new page is bilingual, RTL-safe, metadata-aware, and keyboard operable.

---

## 3. Routes replaced

`src/routes/routePaths.ts` already exposed every required path, so no route path changed.

| Route | Previous state | Current state |
| --- | --- | --- |
| `/services` | `placeholderRoute` | `ServicesPage` |
| `/programs` | `placeholderRoute` | `ProgramsPage` |
| `/transformations` | `placeholderRoute` | `TransformationsPage` |
| `/testimonials` | `placeholderRoute` | `TestimonialsPage` |
| `/pricing` | `placeholderRoute` | `PricingPage` |
| `/contact` | `placeholderRoute` | Unchanged placeholder |

A development-only `/dev/transformations` route was added beside the existing `/dev/components` showcase. Its branch is removed from production output by `import.meta.env.DEV`.

---

## 4. Files created

### Shared media, page primitives, and public components

| File | Purpose |
| --- | --- |
| `src/types/media.ts` | Media aspect/artwork/asset contracts, including `publicPath` and nullable `src` |
| `src/config/imageAssets.ts` | Centralized registry for ten reserved Services/Programs photographs |
| `src/components/common/public/MediaFrame.tsx` | Aspect-controlled frame; renders an image only when `src` exists, otherwise a reserved composition |
| `src/components/common/public/PageHero.tsx` | Shared editorial page hero with optional media slot |
| `src/components/common/public/PageSectionHeading.tsx` | RTL-aware section heading with eyebrow accent |
| `src/components/common/public/PageCTA.tsx` | Shared final WhatsApp conversion block |
| `src/components/common/public/BeforeAfterSlider.tsx` | Pointer, touch, and keyboard before/after comparison |
| `src/components/common/public/TransformationGallery.tsx` | Draggable, scroll-snapping gallery, arrow controls, and empty state |
| `src/components/common/public/ContentIcon.tsx` | Shared decorative icon lookup for content modules |
| `src/components/common/public/TestimonialCard.tsx` | Reusable approved-testimonial card |

### Data contracts and sources

| File | Purpose |
| --- | --- |
| `src/features/transformations/types.ts` | Transformation record, publication/consent states, image, repository contract |
| `src/features/transformations/transformationData.ts` | Empty published source plus the shared `published + granted` filter |
| `src/features/testimonials/types.ts` | Testimonial record, publication/consent states, repository contract |
| `src/features/testimonials/testimonialData.ts` | Empty published source plus the shared `published + granted` filter |

### Services page

| File | Purpose |
| --- | --- |
| `src/pages/public/ServicesPage.tsx` | Page composition and route metadata |
| `src/pages/public/services/servicesContent.ts` | Section ids, offerings, process steps, formats, audience points, WhatsApp actions |
| `src/pages/public/services/components/ServicesHero.tsx` | Section 01 |
| `src/pages/public/services/components/ServiceOfferings.tsx` | Section 02 |
| `src/pages/public/services/components/ServiceProcess.tsx` | Section 03 |
| `src/pages/public/services/components/ServiceFormats.tsx` | Section 04 |
| `src/pages/public/services/components/ServiceAudience.tsx` | Section 05 |
| `src/pages/public/services/components/ServicesCTA.tsx` | Section 06 |

### Programs page

| File | Purpose |
| --- | --- |
| `src/pages/public/ProgramsPage.tsx` | Page composition and route metadata |
| `src/pages/public/programs/programsContent.ts` | Section ids, four categories, detail anchors, process, benefits, WhatsApp actions |
| `src/pages/public/programs/components/ProgramsHero.tsx` | Section 01 |
| `src/pages/public/programs/components/ProgramCategories.tsx` | Section 02 |
| `src/pages/public/programs/components/ProgramDetails.tsx` | Section 03 |
| `src/pages/public/programs/components/ProgramProcess.tsx` | Section 04 |
| `src/pages/public/programs/components/ProgramBenefits.tsx` | Section 05 |
| `src/pages/public/programs/components/ProgramsCTA.tsx` | Section 06 |

### Transformations page

| File | Purpose |
| --- | --- |
| `src/pages/public/TransformationsPage.tsx` | Page composition and route metadata |
| `src/pages/public/transformations/transformationsContent.ts` | Section ids and WhatsApp actions |
| `src/pages/public/transformations/components/TransformationsHero.tsx` | Section 01 |
| `src/pages/public/transformations/components/TransformationGallerySection.tsx` | Section 02 |
| `src/pages/public/transformations/components/TransformationStandards.tsx` | Section 03 |
| `src/pages/public/transformations/components/TransformationsCTA.tsx` | Section 04 |

### Testimonials page

| File | Purpose |
| --- | --- |
| `src/pages/public/TestimonialsPage.tsx` | Page composition and route metadata |
| `src/pages/public/testimonials/testimonialsContent.ts` | Section ids and WhatsApp actions |
| `src/pages/public/testimonials/components/TestimonialsHero.tsx` | Section 01 |
| `src/pages/public/testimonials/components/TestimonialStandards.tsx` | Section 02 |
| `src/pages/public/testimonials/components/TestimonialList.tsx` | Section 03 |
| `src/pages/public/testimonials/components/TestimonialsCTA.tsx` | Section 04 |

### Pricing page

| File | Purpose |
| --- | --- |
| `src/pages/public/PricingPage.tsx` | Page composition and route metadata |
| `src/pages/public/pricing/pricingContent.ts` | Four packages (`priceEgp: null`), comparison rows, included items, formats, FAQ, WhatsApp actions |
| `src/pages/public/pricing/components/PricingHero.tsx` | Section 01 |
| `src/pages/public/pricing/components/PricingPackages.tsx` | Section 02 |
| `src/pages/public/pricing/components/PackageComparison.tsx` | Section 03 |
| `src/pages/public/pricing/components/PricingIncluded.tsx` | Section 04 |
| `src/pages/public/pricing/components/PricingOptions.tsx` | Section 05 |
| `src/pages/public/pricing/components/PricingFaq.tsx` | Section 06 |
| `src/pages/public/pricing/components/PricingCTA.tsx` | Section 07 |

### Localization and development preview

| File | Purpose |
| --- | --- |
| `src/i18n/locales/pages/en.ts` | Complete English `pages` namespace bundle |
| `src/i18n/locales/pages/ar.ts` | Complete Arabic bundle, typed against the English shape |
| `src/i18n/locales/pages/types.ts` | `DeepStringify` helper for compile-time key parity |
| `src/dev/TransformationPreview.tsx` | Development-only five-record gallery fixture and filter demonstration |

### Reserved image directories

Created with `.gitkeep` files:

- `public/images/services/`
- `public/images/programs/`
- `public/images/testimonials/`
- `public/images/transformations/before/`
- `public/images/transformations/after/`

### Documentation and evidence

| File | Purpose |
| --- | --- |
| `docs/reports/TASKS_09_12_PRE_IMPLEMENTATION_AUDIT.md` | Pre-implementation audit |
| `docs/reports/TASKS_09_12_IMPLEMENTATION_REPORT.md` | This report |
| `docs/reports/tasks-09-12-evidence/README.md` | QA matrix, results, and reproduction notes |
| `docs/reports/tasks-09-12-evidence/qa-results.json` | Full browser QA metrics and interaction data |
| `docs/reports/tasks-09-12-evidence/qa-harness.cjs` | Reproducible local CDP harness |
| `docs/reports/tasks-09-12-evidence/screenshots/` | 61 QA screenshots |

---

## 5. Files modified

| File | Change |
| --- | --- |
| `src/routes/publicRoutes.tsx` | Replaced the five placeholder routes with the five real pages; imports updated |
| `src/routes/AppRoutes.tsx` | Added the DEV-only lazy `/dev/transformations` route |
| `src/i18n/namespaces.ts` | Registered the new `pages` namespace |
| `src/i18n/locales/en.ts` | Imported and merged `enPages` as `pages` |
| `src/i18n/locales/ar.ts` | Imported and merged `arPages` as `pages` |
| `index.html` | Added `<link rel="icon" href="data:," />` to remove the pre-existing `/favicon.ico` 404 during QA |

No existing Home or About component, public navigation entry, footer entry, layout, guard, coach page, or client page was modified.

---

## 6. Shared architecture and components

- **`PageHero`** keeps the same hero structure across all five pages: eyebrow with mirrored accent rule, two-line `h1`, description, optional availability pill, primary and secondary actions, optional note, and an optional media column. One `main h1` exists per page.
- **`PageSectionHeading`** centralizes eyebrow, title, description, and accessible title ids; Arabic eyebrows avoid forced Latin letter-spacing.
- **`PageCTA`** centralizes the closing panel, WhatsApp action, note, and secondary route link.
- **`BeforeAfterSlider`**:
  - Pointer drag for mouse, pen, and touch.
  - `touch-action: pan-y` keeps vertical page scrolling natural.
  - Focusable handle with `role="slider"`, `aria-valuemin/max/now`, and localized `aria-valuetext`.
  - Arrow keys move by 2%, Shift+Arrow by 10%, Home/End jump to the edges.
  - The whole widget carries `data-no-drag` so gallery dragging never competes with comparison dragging.
  - Uses physical left/right for image panels so “before” and “after” never swap visually in RTL.
- **`TransformationGallery`**:
  - Native horizontal scrolling with scroll snap and `overscroll-x-contain`.
  - Mouse drag from card bodies and gaps; interactive elements and the slider opt out.
  - Direction-aware previous/next arrow controls with localized labels.
  - Renders a professional `EmptyState` when no record is publishable.
- **`ContentIcon`** maps content ids to decorative Lucide icons; all icons are `aria-hidden`.
- **`TestimonialCard`** renders the quote, optional rating, and optional photo or initial. Ratings and photos appear only when supplied by an approved record.

Accessibility practices applied across the pages:

- Semantic `<section>` with `aria-labelledby`, ordered headings, lists, figures, and table semantics.
- Native `<details>/<summary>` FAQ with a visible focus style and keyboard support.
- Comparison table has a screen-reader caption, column/row scopes, and visually hidden “Included/Not included” text per cell.
- All icon-only gallery buttons have localized `aria-label`s.
- All interactive controls keep the existing focus shadow and reduced-motion behavior.
- Decorative graphics and icons are hidden from assistive technology.

---

## 7. Image architecture

`MediaFrame` renders an official `<img>` only when `asset.src` is non-null. While `src` is null, it renders a stable aspect-ratio figure with:

- a localized label,
- a localized “Image reserved” badge,
- a localized note explaining which real photograph will appear,
- one of five decorative compositions (`lines`, `rings`, `grid`, `frame`, `diagonal`),
- the brand mark, using only existing tokens.

Because no request is issued while `src` is null, the application cannot show a broken image or log a missing-asset 404.

### Reserved Services and Programs paths

| Asset id | Final public path | Aspect |
| --- | --- | --- |
| `services-hero` | `/images/services/hero.jpg` | Portrait `4/5` |
| `services-personal-training` | `/images/services/personal-training.jpg` | Landscape `4/3` |
| `services-online-coaching` | `/images/services/online-coaching.jpg` | Landscape `4/3` |
| `services-nutrition-guidance` | `/images/services/nutrition-guidance.jpg` | Landscape `4/3` |
| `services-transformation-programs` | `/images/services/transformation-programs.jpg` | Landscape `4/3` |
| `programs-hero` | `/images/programs/hero.jpg` | Portrait `4/5` |
| `programs-personal-training` | `/images/programs/personal-training.jpg` | Landscape `4/3` |
| `programs-online-coaching` | `/images/programs/online-coaching.jpg` | Landscape `4/3` |
| `programs-fitness-transformation` | `/images/programs/fitness-transformation.jpg` | Landscape `4/3` |
| `programs-nutrition-guidance` | `/images/programs/nutrition-guidance.jpg` | Landscape `4/3` |

Each asset also stores its localized alt/label/note keys and object position. Activating a photograph requires only placing the file at `publicPath` and setting `src` to the same path; no page or component changes.

### Transformation and testimonial media

- Before images: `/images/transformations/before/<record-id>.jpg`
- After images: `/images/transformations/after/<record-id>.jpg`
- Testimonial portraits: `/images/testimonials/<record-id>.jpg`

These paths live in record data, so they remain empty until a real, approved record supplies them. The gallery falls back to labelled comparison placeholders when a record has no image.

---

## 8. Services page

Sections:

1. **Hero** — “Training built around your life.” with online/in-person availability, WhatsApp primary action, and an anchor to the services list. A reserved coaching photograph occupies the media column.
2. **Offerings** — four services: personal training, online coaching, nutrition guidance, transformation programs. Each has a description, three points, a reserved photograph, and a specific WhatsApp action.
3. **Process** — conversation, plan, follow-up, adjustment, with a note that exact structure and timing are agreed personally.
4. **Formats** — online and offline cards, each with three points and its own WhatsApp action.
5. **Audience** — four visitor profiles, plus an explicit medical disclaimer telling visitors with an injury or medical condition to consult a doctor. Coaching is not presented as medical care.
6. **CTA** — WhatsApp start plus a link to `/programs`.

No service price, session length, location, certification, or guaranteed outcome is stated.

---

## 9. Programs page

Sections:

1. **Hero** — “A program for the goal you actually have.” with four program categories and a note that duration and price are agreed directly.
2. **Categories** — personal training, online coaching, fitness transformation, nutrition guidance. Each card has a reserved image, summary, and a “View program details” anchor.
3. **Details** — four detailed blocks with focus lists and a “Who it suits” statement. Each block has an anchor id generated by `programDetailId`, so category links land on real content.
4. **Process** — first conversation, set direction, build the plan, review and adjust.
5. **Benefits** — clarity, structure, accountability, adaptation, and long-term habits.
6. **CTA** — WhatsApp help choosing a program plus a link to `/pricing`.

Program copy describes coaching focus and process only. No fixed duration, price, result, or eligibility guarantee is implied.

---

## 10. Transformations page

Sections:

1. **Hero** — “Real progress, shared with permission.” with a note that nothing is shown before client approval.
2. **Gallery** — `TransformationGallery` fed by `selectPublishedTransformations(transformationRecords)`. Production currently returns zero records, so the page renders a professional empty state with a WhatsApp action. The gallery supports multiple records, horizontal browsing, and the before/after slider when records exist.
3. **Publication standards** — written consent, coach review, and privacy/withdrawal.
4. **CTA** — starts a conversation without requiring a transformation photo.

Visibility rule:

```ts
publicationStatus === 'published' && consentStatus === 'granted'
```

Records with declined/withdrawn consent, drafts, in-review records, or archived records never render. The dev preview demonstrates this filter with two intentionally hidden fixtures.

After QA, the gallery was exercised with three publishable preview records:

- BEFORE/AFTER labels visible.
- Mouse drag moved the divider 50 → 80.
- Keyboard ArrowRight moved it 80 → 82.
- Gallery arrows moved `scrollLeft` 4 → 176.
- Mouse drag moved the gallery 0 → 176.
- Touch drag moved the divider 50 → 75.
- Touch swipe moved the gallery 4 → 356.
- Vertical touch swipe starting on the comparison surface still scrolled the page 0 → 239.

---

## 11. Testimonials page

Sections:

1. **Hero** — “Words from clients, published with consent.” with a note that no review, name, or rating appears without a real record.
2. **Standards** — consent, verified source, unedited meaning.
3. **List** — `selectPublishedTestimonials(testimonialRecords)` currently returns zero records, so the page renders a professional empty state with a WhatsApp action. When records exist, `TestimonialCard` renders quotes, optional ratings, and optional photos.
4. **CTA** — WhatsApp conversation plus a link to `/services`.

No sample quote, invented client, fabricated rating, or placeholder portrait is shipped.

---

## 12. Pricing page

Sections:

1. **Hero** — “Clear coaching, confirmed personally.” with EGP currency context, a “prices confirmed on WhatsApp” note, and a WhatsApp action.
2. **Packages** — four packages. Every package currently has `priceEgp: null`, so each renders “Contact for pricing” and its own WhatsApp action instead of a number. The featured badge is editorial, not a discount or claim.
3. **Comparison** — seven coaching elements across four packages, with screen-reader included/not-included text and a caption.
4. **Included items** — six foundations shared by every coaching relationship.
5. **Formats** — online and offline options, each with three points and a WhatsApp action.
6. **FAQ** — five native disclosures covering start, why prices are not listed, payment, format choice, and beginners.
7. **CTA** — WhatsApp package enquiry plus a link to `/programs`.

No price, discount, duration, instalment, refund policy, guarantee, or payment account is invented. The page explicitly states that no payment is taken on the website. `useFormatting().formatCurrency` is wired but only runs for a non-null `priceEgp`, so activating verified prices requires data changes only.

---

## 13. Localization, RTL, metadata, and content integrity

### Localization

- New `pages` namespace, registered in `namespaces.ts` and merged into the English and Arabic resources.
- Separating page copy from the existing flat `public.services` footer labels avoids key collisions.
- The Arabic bundle is typed as `DeepStringify<PagesTranslation>`, so a missing or extra key fails typechecking.
- No user-facing string is hardcoded in the five page components. Content modules store translation keys; components resolve them with `useTranslation('pages')`.
- All WhatsApp labels and prefilled messages exist in both locales.
- English and Arabic pass at every tested viewport with no raw translation keys visible.

### RTL

- Layout uses logical utilities (`ms`, `me`, `ps`, `pe`, `start`, `end`), so cards, accents, and spacing mirror correctly.
- Gallery arrow icons and scroll direction are direction-aware.
- The comparison uses physical left/right for image identity, while its surrounding layout mirrors normally.
- Arabic eyebrows remove forced Latin tracking.
- Long headings and labels use `break-words`/`min-w-0` to avoid overflow.

### Metadata

Every page calls the existing `useDocumentMetadata` hook:

| Route | EN title | AR title |
| --- | --- | --- |
| `/services` | Coaching Services \| SHIHAB SHAABAN | خدمات التدريب \| SHIHAB SHAABAN |
| `/programs` | Coaching Programs \| SHIHAB SHAABAN | برامج التدريب \| SHIHAB SHAABAN |
| `/transformations` | Client Transformations \| SHIHAB SHAABAN | تحولات العملاء \| SHIHAB SHAABAN |
| `/testimonials` | Client Testimonials \| SHIHAB SHAABAN | آراء العملاء \| SHIHAB SHAABAN |
| `/pricing` | Coaching Packages & Pricing \| SHIHAB SHAABAN | الباقات والأسعار \| SHIHAB SHAABAN |

The hook updates the document title, the existing description meta tag, and restores brand defaults on unmount. Every captured page had a title, description, and `h1`.

Language switching was verified without a reload on `/pricing`: `lang` changed `en → ar`, `dir` changed `ltr → rtl` (and back), the localized title changed, a `window` marker survived the switch, and `shihab-language=ar` persisted in storage.

### Content integrity

Intentionally absent from production content:

- Testimonials, client names, client photos, ratings, or quotes.
- Transformation photos, outcomes, timeframes, or client identities.
- Package prices, discounts, instalments, durations, guarantees, or refund terms.
- Certifications, years of experience, client counts, gym locations, or schedules.
- Medical or rehabilitation claims.

Explicit safeguards:

- `transformationRecords` and `testimonialRecords` are empty arrays.
- Both pages filter with `published + granted`.
- Every package has `priceEgp: null`.
- Services includes a doctor-consultation note for injuries/medical conditions.
- Pricing states that no payment is collected on the site.
- Dev fixtures are labelled “Preview record” and live in a DEV-only branch.

---

## 14. QA verification and evidence

### Static verification

| Command | Result |
| --- | --- |
| `npm run typecheck` | Passed |
| `npm run lint` | Passed |
| `npm run build` | Passed |

Build output:

- `dist/index.html` — 0.75 kB (gzip 0.39 kB)
- `dist/assets/index-*.css` — 48.64 kB (gzip 8.61 kB)
- `dist/assets/index-*.js` — 602.35 kB (gzip 160.61 kB)
- One advisory: the main JS chunk exceeds the 500 kB recommendation. Build succeeds; no runtime failure is associated with the warning.

### Browser QA

58 page captures across 5 routes × 5 widths × 2 locales, plus Home/About regressions at 390 and 1440 px.

| Check | Result |
| --- | --- |
| Widths | 360, 390, 768, 1024, 1440 px |
| Locales | EN/LTR and AR/RTL |
| Horizontal overflow | 0 failures |
| Raw translation-key leakage | 0 |
| Missing title/description/`h1` | 0 |
| Console errors, exceptions, failed requests, HTTP ≥ 400 | 0 |
| AR direction failures | 0 |
| EN direction failures | 0 |
| Transformation and testimonial empty states | Present on all 20 route/viewport/locale runs |

Evidence:

- `docs/reports/tasks-09-12-evidence/qa-results.json`
- `docs/reports/tasks-09-12-evidence/screenshots/` — 61 images
- `docs/reports/tasks-09-12-evidence/README.md`
- `docs/reports/tasks-09-12-evidence/qa-harness.cjs`

The final QA run had zero error bundles. After that run, the only code change was the addition of non-rendered `publicPath` metadata to the image registry and its type; typecheck, lint, and build were re-run and passed. No rendered behavior changed, so the browser results remain representative.

---

## Business-owner inputs required

The implementation is complete, but the following real business content is required before launch. None of it should be filled in by a developer without confirmation.

### 1. Photography

Supply real, owned photographs for the ten reserved paths listed in section 7, plus transformation before/after sets and testimonial portraits. For each photograph, supply or approve:

- the final file and crop,
- the alt text,
- whether the person may be identified,
- any usage restriction.

### 2. Approved transformations

For each publishable transformation, provide:

- verified client display name or approved anonymous label,
- before and after photographs,
- description wording,
- duration and date labels only if they are accurate and approved,
- explicit publication consent,
- confirmation that no medical claim is included.

Do not publish a record until consent is documented and the coach has reviewed it.

### 3. Approved testimonials

For each testimonial, provide:

- the exact quote the client approved,
- the display name or anonymous label,
- optional portrait and its approval,
- optional rating only if the client supplied it,
- explicit publication consent.

### 4. Pricing and commercial terms

Confirm:

- verified price in EGP for each of the four packages,
- package duration and what happens at renewal,
- exact package inclusions and exclusions (to validate the comparison table),
- payment method and account details,
- whether any discount, instalment, refund, or guarantee should exist,
- whether the “Complete support” featured badge should stay on personal training.

Until prices are supplied, every package must keep the “Contact for pricing” treatment.

### 5. Program and service wording

Confirm that the four service/program names, focus areas, audience descriptions, and process steps match the actual offer. Confirm the Arabic terminology with a native Arabic reviewer, especially “transformation”, “online coaching”, and “nutrition guidance”.

### 6. WhatsApp and conversion details

Verify the configured WhatsApp number, default prefilled messages, response expectations, and whether any booking link, payment link, or contact form should replace or supplement WhatsApp.

### 7. Contact page and launch assets

`/contact` remains a placeholder and was outside this batch. Decide whether it needs implementation, and supply any domain, social preview image, favicon, or analytics requirements.

---

## Known limitations

- There is no backend, database, upload flow, or coach-dashboard editor in this batch. Real records must currently be added to the typed source modules; a future task can replace them with an API returning the same contracts.
- Transformation and testimonial sections intentionally show empty states until approved records exist.
- Pricing intentionally shows “Contact for pricing” until verified prices exist.
- Browser QA ran in headless Chrome only; Safari and Firefox were not part of this run.
- The project has no automated unit-test runner; verification relies on typecheck, lint, build, and CDP browser QA.
- The main JS bundle triggers Vite’s 500 kB chunk advisory. This should be reviewed in a later performance task, but it does not block acceptance.
- `/contact` remains the only public placeholder.
