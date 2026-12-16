# Task 07 — Public Website: Homepage & Brand Experience: Implementation Report

Status: **COMPLETE**  
Date: 2026-11-27  
Scope: Public homepage and brand experience only. No full inner public pages, dashboard work, auth, backend, or future tasks.

## 1. Summary of implemented work

The homepage placeholder was replaced with a full premium public homepage built on the existing Task 06A shell:

- One hero section with editorial typography, WhatsApp and internal CTAs, and a clearly labelled CSS-only reserved area for Shihab’s future official photograph.
- A concise brand introduction built from established brand facts only.
- A training-format overview covering online, offline, and individualized coaching.
- An honest programs preview describing the coaching process, with no invented names, prices, durations, or outcomes.
- A neutral transformations preview that explicitly states that no results are shown yet.
- A tasteful testimonials empty state with no invented quotes, names, ratings, or people.
- A dedicated WhatsApp conversion section.
- Full English and Arabic copy in the existing `public` i18next namespace.
- A small, backward-compatible header and footer refinement: the wordmark link now has a translated accessible name, and the footer wordmark links back to home.
- All other public routes remain placeholders under the existing router.

No new dependency, styling framework, i18next instance, metadata framework, route system, asset, fake identity, fake testimonial, fake result, or payment functionality was introduced.

## 2. Final homepage section structure

Rendered through `PublicLayout` at `/`:

1. `HomeHero` — `h1`, eyebrow, supporting copy, availability chip, primary WhatsApp CTA, secondary `/services` link, `CoachPortraitPlaceholder`.
2. `BrandIntroduction` — brand positioning with three non-biographical principle rows.
3. `TrainingServices` — three format articles with a `/services` CTA.
4. `ProgramsPreview` — high-level three-step process, honest note about unpublished details, `/programs` CTA.
5. `TransformationsPreview` — neutral reserved panel with a “coming soon” empty message and `/transformations` CTA.
6. `TestimonialsPreview` — centered `EmptyState` with an honest unpublished message and `/testimonials` CTA.
7. `WhatsAppConversion` — final conversion band with the exact base WhatsApp URL.

The page has one `<h1>` and six section `<h2>` headings. The final DOM snapshot reported `sections: 7`.

## 3. Header and footer implementation details

The existing Task 06A shell was preserved rather than rebuilt:

- `PublicNavbar` still provides the sticky header, typographic `SHIHAB SHAABAN` wordmark, skip link, `LanguageSwitcher`, login link, WhatsApp CTA, route-derived desktop navigation at `xl`, and the mobile menu trigger below `xl`.
- Added a translated `aria-label` (`homeLinkLabel`) to the wordmark link so its accessible name clearly includes “Home”.
- `PublicMobileMenu` still uses the Task 05 `Dialog`, with Escape, focus trap, focus restoration, scroll lock, link-click close, language switcher, login, and WhatsApp CTA.
- `NavLink` continues to provide `aria-current="page"` active indication. QA confirmed `/` activates the home link and `/programs` activates the programs link.
- `PublicFooter` was preserved; its brand wordmark is now a link to `/` with a visible focus state. Quick links, service labels, WhatsApp contact, honest social labels, and dynamic copyright year remain unchanged.
- No fake social URLs were added.

QA confirmed the desktop link row is hidden at 390/768/1024 and visible at 1440; the menu trigger is visible at 390/768/1024 and hidden at 1440.

## 4. Reused components and architecture

Reused without reimplementation:

- `PublicLayout`, `PublicNavbar`, `PublicMobileMenu`, `PublicFooter`.
- `LanguageSwitcher`.
- `WhatsAppLink` and `buildWhatsAppUrl`.
- `publicNavItems`, `footerQuickLinks`, `routePaths`.
- Task 05 `Dialog` and `EmptyState`.
- Tailwind token utilities generated from `src/config/brand.ts` through `applyBrandToDocument()` and `src/styles/index.css`.
- The single i18next instance and the existing `public`, `navigation`, `brand`, and `language` namespaces.
- The existing document metadata mechanism in `applyBrand.ts`.

Only the homepage route element changed. The router, guards, brand config, design tokens, Task 05 primitives, coach layout, client layout, and `package.json` were not changed.

## 5. New components and files

### Created

| File | Purpose |
| --- | --- |
| `docs/reports/TASK_07_PRE_IMPLEMENTATION_AUDIT.md` | Mandatory pre-implementation audit. |
| `docs/reports/TASK_07_IMPLEMENTATION_REPORT.md` | This report. |
| `src/pages/public/HomePage.tsx` | Composes the homepage sections. |
| `src/pages/public/home/HomeSectionHeading.tsx` | Shared accessible section heading pattern. |
| `src/pages/public/home/HomeHero.tsx` | Editorial hero and CTAs. |
| `src/pages/public/home/CoachPortraitPlaceholder.tsx` | Reserved media area for the future real photograph. |
| `src/pages/public/home/BrandIntroduction.tsx` | Brand/philosophy introduction. |
| `src/pages/public/home/TrainingServices.tsx` | Training-format overview. |
| `src/pages/public/home/ProgramsPreview.tsx` | Neutral programs preview. |
| `src/pages/public/home/TransformationsPreview.tsx` | Honest transformations empty preview. |
| `src/pages/public/home/TestimonialsPreview.tsx` | Honest testimonials empty state. |
| `src/pages/public/home/WhatsAppConversion.tsx` | Final WhatsApp conversion band. |
| `docs/reports/task-07-evidence/*.png` | 10 captured browser-QA screenshots (5 dev, 5 preview). |

### Modified

| File | Change |
| --- | --- |
| `src/routes/publicRoutes.tsx` | Homepage now renders `HomePage`; all other public routes remain placeholders. |
| `src/i18n/locales/en.ts` | Added `public.homeLinkLabel` and complete `public.home.*` English copy. |
| `src/i18n/locales/ar.ts` | Added matching `public.homeLinkLabel` and `public.home.*` Arabic copy. |
| `src/components/common/public/PublicNavbar.tsx` | Added translated accessible name to the brand/home link. |
| `src/components/common/public/PublicFooter.tsx` | Made the footer brand wordmark a link to `/`. |

## 6. Localization and RTL/LTR details

- All new user-facing text lives under `public.home.*`; no homepage string is hardcoded in JSX.
- Added `public.homeLinkLabel` for the refined wordmark accessible name.
- The `public` namespace was extended; no second namespace or i18next instance was created.
- Arabic copy was written as natural professional Arabic, not literal word-for-word English.
- Document language behavior was verified:
  - EN: `lang="en"`, `dir="ltr"`, body font `Montserrat, system-ui, ...`.
  - AR: `lang="ar"`, `dir="rtl"`, body font `Cairo, "Segoe UI", Tahoma, sans-serif`.
- Language switching persists through `localStorage['shihab-language']`; QA confirmed `ar` is stored and restored after reload.
- Layout uses logical utilities where direction matters (`text-start`, `border-s`, `ps-*`, `start-*`, `end-*`, `ms/me`-style behavior through existing shell classes). No hardcoded left/right assumptions were added for homepage accents or spacing.
- WhatsApp prefilled messages come from translations and were verified in both languages with correct URL encoding.

## 7. Responsive behavior

Browser QA was run at all required sizes in both languages:

- 360 × 800
- 390 × 844
- 768 × 1024
- 1024 × 768
- 1440 × 900

At every viewport and locale:

- `scrollWidth === clientWidth`; no horizontal overflow was reported.
- The hero grid collapses below `lg`; text remains first in document order, followed by the reserved media area.
- Service columns stack on mobile and become three columns at `md`.
- Programs and transformations sections use two-column layouts only when there is sufficient width.
- Buttons use `min-h-10` / `min-h-12`, full width on small screens where appropriate, and visible focus rings.
- No fixed-height text container was used; Arabic wrapping was covered by the same snapshots.

The existing `PublicLayout` container and padding were intentionally preserved.

## 8. Accessibility considerations

- Semantic `section`, `article`, `figure`, `ul`, `ol`, `nav`, `main`, `header`, and `footer` elements are used.
- Each homepage section has an `aria-labelledby` reference to its heading; the hero owns the single `h1`.
- The existing skip link remains the first focusable element.
- `NavLink` provides `aria-current="page"`; QA confirmed correct active states.
- The mobile menu retains `aria-haspopup`, `aria-expanded`, and `aria-controls`; Escape closes it and focus returns to the trigger when it was keyboard-focused.
- QA confirmed the mobile menu opens, contains 8 links, language switching, and WhatsApp; clicking `/programs` closes it and navigates correctly.
- Keyboard focus states were verified programmatically: the focused control matched `:focus-visible` and exposed the brand-red `shadow-focus` ring (`rgb(214, 40, 40) 0px 0px 0px 4px`).
- WhatsApp links include descriptive translated `aria-label` text through `WhatsAppLink`.
- Decorative placeholder geometry is `aria-hidden`; no decorative element conveys required information.
- Transitions use existing `motion-reduce:transition-none` conventions; no infinite or large animation library was added.
- Empty states use real prose rather than fake quotation marks, ratings, portraits, or results.

## 9. WhatsApp integration details

- Destination is derived from `brand.whatsappNumber` through `src/config/whatsapp.ts`; no number is hardcoded in homepage components.
- Four WhatsApp links appear on the homepage: header, hero, footer, and conversion band.
- QA on both dev and preview builds reported:
  - `waCount: 4`
  - `waInvalid: 0`
  - `waExact: 1`
  - `waPrefilled: 3`
- The conversion band CTA uses an empty message so its href is exactly `https://wa.me/201024820805`.
- Prefilled links use translated messages and are URL-encoded by `buildWhatsAppUrl`; verified examples:
  - EN: `https://wa.me/201024820805?text=Hello%20Coach%2C%20I%20would%20like%20to%20apply%20for%20coaching.`
  - AR: Arabic message correctly encoded.
- `WhatsAppLink` continues to set `target="_blank"` and `rel="noopener noreferrer"`.
- No payment gateway or online-payment claim was added; the conversion copy states that coaching, availability, and payment are discussed on WhatsApp.

## 10. Exact verification commands and results

| Command | Result |
| --- | --- |
| `npm run typecheck` | Passed — no output/errors. |
| `npm run lint` | Passed — no output/errors. |
| `npm run build` | Passed — `tsc -b && vite build`; 2245 modules transformed; built in 1.90s. |

Production build output:

```text
dist/index.html                   0.71 kB │ gzip:   0.38 kB
dist/assets/index-95zyEPyd.css   36.59 kB │ gzip:   6.90 kB
dist/assets/index-BVAwZLUl.js   427.19 kB │ gzip: 127.99 kB
✓ built in 1.90s
```

No source changes were made after this build.

## 11. Browser QA results and tested viewports

Browser automation was available and was used.

### Environment

- Chrome 158 headless with CDP on `localhost:9222`.
- Dev server: `http://127.0.0.1:5173`.
- Preview server: `http://127.0.0.1:4173`.
- Reusable QA script: `C:\Users\AIA\AppData\Local\Temp\opencode\cdp-07-qa.mjs` (outside the repository).
- Both servers were stopped manually after QA; their exit code 1 is expected from that stop.

### Results

Both dev and preview runs reported `PROBLEMS []`.

Verified in both environments:

- Homepage loads with `path:"/"`, `sections:7`, one `h1`, and six section `h2` headings.
- English and Arabic document direction/language/font are correct at all five viewports.
- No horizontal overflow at any tested viewport/locale.
- No broken images (`brokenImages: 0`); the homepage intentionally contains no `<img>` elements.
- No residual route-placeholder text on the homepage.
- Navigation destinations exactly match the eight existing public routes; no extra or duplicate routes.
- All seven non-home public routes still render their original placeholders with the expected translated headings.
- Active navigation indication is correct on `/` and `/programs`.
- WhatsApp URLs all use `https://wa.me/201024820805`; one exact base URL and three correctly encoded prefilled messages.
- Mobile menu opens in EN and AR; the EN dialog was verified with title `Navigation menu`, 8 links, language switcher, and WhatsApp link; the AR dialog was verified with title `قائمة التنقل` and 8 links.
- Clicking a mobile menu link closes the dialog and navigates to `/programs`.
- Escape closes the dialog and focus returns to the menu trigger.
- Keyboard focus is visible with the brand-red focus ring.
- No console errors or runtime exceptions were captured.

## 12. Screenshots or evidence if available

Ten screenshots were captured under `docs/reports/task-07-evidence/`:

- `dev-1440-en-home.png`, `dev-768-en-home.png`, `dev-390-ar-home.png`
- `dev-390-ar-after-switch.png`, `dev-1440-en-final.png`
- `preview-1440-en-home.png`, `preview-768-en-home.png`, `preview-390-ar-home.png`
- `preview-390-ar-after-switch.png`, `preview-1440-en-final.png`

Screenshots are non-empty PNG files. Visual image review was not available to the implementing agent, so visual confirmation is limited to the programmatic DOM, layout, direction, overflow, link, and console assertions above.

## 13. Known limitations and future content dependencies

- The coach media area is an intentional labelled placeholder. A real, approved Shihab photograph must be supplied before it can show a portrait; no stock or generated person is used.
- Transformations remain an empty/coming-soon preview. Real client stories, approved images, and measurements are required before it can show results.
- Testimonials remain intentionally empty until real, permitted client feedback is available.
- Program details are not available, so only a neutral process preview is implemented. No program names, prices, durations, included services, or promised outcomes were invented.
- The full About, Services, Programs, Transformations, Testimonials, Pricing, and Contact pages remain their existing placeholders.
- Metadata continues to use the existing global brand title and description mechanism; no route-level metadata framework was introduced.
- No backend, auth change, database, payment gateway, or fake API data was added.
- The project has no automated unit-test script; verification relied on typecheck, lint, build, and CDP browser QA.

## 14. Explicit completion boundary

Task 07 is complete. No future task was started: no full About/Services/Programs/Pricing/Transformations/Testimonials/Contact page, no coach dashboard feature, no client portal feature, no backend service, no auth integration, no database work, and no payment integration was implemented.

Both required reports are available:

- `docs/reports/TASK_07_PRE_IMPLEMENTATION_AUDIT.md`
- `docs/reports/TASK_07_IMPLEMENTATION_REPORT.md`
