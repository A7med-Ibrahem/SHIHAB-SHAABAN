# Task 07 — Public Website: Homepage & Brand Experience: Pre-Implementation Audit

Status: **COMPLETE — implementation may begin**  
Date: 2026-11-27  
Scope: Public homepage and brand experience only. No full inner public pages, dashboard work, auth, backend, or future tasks.

## 1. Current public website architecture

### 1.1 Project and scripts

`package.json` defines a Vite 8 + React 19 + TypeScript 5.9 single-page application. Relevant dependencies are `react-router-dom` 7, `i18next` 27 / `react-i18next` 18, `lucide-react` 1, Tailwind CSS 4 via `@tailwindcss/vite`, and `recharts` for later dashboard tasks. There is no animation library, no test runner, and no additional styling framework.

Available scripts:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Vite development server |
| `npm run build` | `tsc -b && vite build` |
| `npm run preview` | Preview the production build |
| `npm run typecheck` | `tsc -b` |
| `npm run lint` | `eslint .` |
| `npm run lint:fix` | `eslint . --fix` |

The project uses import aliases such as `@/...`; no alias change is needed.

### 1.2 Routing

`src/routes/routePaths.ts` is the single source of public paths:

`/`, `/about`, `/services`, `/programs`, `/transformations`, `/testimonials`, `/pricing`, `/contact`, `/login`.

`src/routes/AppRoutes.tsx` wraps all public routes in `PublicLayout`:

```tsx
<Route element={<PublicLayout />}>
  {publicRoutes}
</Route>
```

`src/routes/publicRoutes.tsx` currently registers the homepage as a placeholder and all other public routes through `placeholderRoute(...)`:

```tsx
<Route key="home" index element={<RoutePlaceholder titleKey="navigation:home" />} />
```

`/login` is registered separately through `GuestRoute`, outside `PublicLayout`. Coach and client routes are separately guarded and must remain untouched.

### 1.3 Public shell from Task 06A

`src/layouts/public/PublicLayout.tsx` renders:

- `PublicNavbar`
- `main#main-content` with `mx-auto w-full max-w-7xl flex-1 px-4 py-10 ... sm:px-6 sm:py-12 lg:px-8`
- `Outlet`
- `PublicFooter`

`PublicNavbar` already provides a sticky semantic header, typographic `SHIHAB SHAABAN` wordmark, eight route-derived links at `xl`, `LanguageSwitcher`, login link, WhatsApp CTA, skip link, and a menu trigger below `xl`. `PublicMobileMenu` is a `Dialog` containing all public links, language switching, login, and WhatsApp CTA. `Dialog` already handles Escape, focus trapping, focus restoration, scroll lock, and backdrop close. `PublicFooter` already provides brand information, quick links, coaching service labels, WhatsApp contact, honest social labels with no fake URLs, and a dynamic copyright year.

This shell is therefore a foundation to preserve, not rebuild.

## 2. Existing components that should be reused

| Existing asset | Reuse in Task 07 |
| --- | --- |
| `PublicLayout` | Wraps the new homepage exactly as it wraps current routes. |
| `PublicNavbar` / `PublicMobileMenu` | Header/navigation, active states, keyboard behavior, responsive menu. |
| `PublicFooter` | Public footer and dynamic copyright. |
| `LanguageSwitcher` | Existing AR/EN control in the header and mobile menu; no second switcher. |
| `WhatsAppLink` | All WhatsApp CTAs; it already derives the URL from brand config, uses translated messages, adds a descriptive `aria-label`, and sets `target="_blank" rel="noopener noreferrer"`. |
| `publicNavItems` / `footerQuickLinks` / `routePaths` | All homepage navigation destinations. No hardcoded route strings. |
| `Dialog` | Mobile menu behavior; no new modal implementation. |
| `EmptyState` or the same visual convention | Honest testimonials empty state. |
| `Card` / `Badge` / existing Tailwind token utilities | Premium surfaces where appropriate; avoid a wall of identical cards. |
| `brand`, `applyBrandToDocument`, `applyDocumentLanguage` | Colors, typography, spacing, radii, shadows, locale/direction/font behavior, metadata. |
| `useTranslation` | All user-facing copy in the existing `public` namespace. |

No Task 05 primitive needs to be reimplemented. Small backward-compatible changes are allowed only if browser QA exposes a concrete issue, and would be documented in the final report.

## 3. Current homepage implementation and gaps

The homepage is currently only:

```tsx
<RoutePlaceholder titleKey="navigation:home" />
```

`RoutePlaceholder` renders a single translated `<h1>` and optional description. There is no hero, brand introduction, services overview, programs preview, transformations preview, testimonials handling, WhatsApp conversion section, homepage-specific copy, or homepage imagery treatment.

Additional gaps:

- No `src/assets` directory and no real Shihab photograph exists.
- No verified client transformation images, client names, results, or measurements exist.
- No verified testimonials, ratings, or review text exist.
- No actual program names, prices, durations, included services, or promised outcomes are available.
- Document metadata is global only: `applyBrandToDocument(brand)` sets `document.title = brand.name` and the `description` meta tag to `${brand.name} — ${brand.descriptor}`. This is an established mechanism and is appropriate for the homepage; no second metadata framework is justified.

## 4. Existing design tokens and styling conventions

- `src/config/brand.ts` is the single source of truth. It defines near-black backgrounds (`#101010`, `#151515`, `#1B1B1B`), charcoal surfaces, brand red `#D62828` with hover/active/subtle variants, off-white text, subtle borders, spacing, radii, shadows, and a complete typography scale.
- `src/utils/applyBrand.ts` publishes every token as a `--brand-*` CSS custom property before React renders, sets `theme-color`, `description`, and the document title.
- `src/styles/index.css` maps those variables into Tailwind 4 `@theme inline` utilities. Examples: `bg-brand-background`, `text-brand-text-secondary`, `border-brand-border-subtle`, `text-h1`, `text-body-large`, `shadow-card`, `shadow-focus`.
- English uses Montserrat; Arabic uses Cairo. `documentLanguage.ts` switches `--brand-font-active` with the locale.
- Global CSS sets `color-scheme: dark`, `text-align: start`, anti-aliased text, and a visible `:focus-visible` outline. Existing components also use `focus-visible:shadow-focus focus-visible:outline-none` and `motion-reduce:transition-none`.
- Shell components use logical utilities such as `text-start`, `border-s-2`, `focus:start-4`, and `justify-between`. `docs/localization.md` explicitly recommends logical properties over physical left/right assumptions.
- The approved visual direction is “Luxury Performance”: restrained red accents, premium surfaces, controlled contrast, generous spacing, subtle transitions, and no generic gym-template styling. No new color values or Tailwind config are needed.

## 5. Existing localization and RTL/LTR implementation

- `src/i18n/index.ts` creates the application’s **single** i18next instance with `en` and `ar` resources, `fallbackLng: 'en'`, and registered namespaces from `src/i18n/namespaces.ts`.
- Current namespaces: `translation`, `common`, `navigation`, `language`, `brand`, `ui`, `public`, `coach`, `client`.
- The `public` namespace already contains shell strings, WhatsApp labels/messages, service labels, and footer copy. It is the correct place for homepage copy; a new namespace would fragment closely related content.
- `setAppLocale()` changes language without reload and persists the preference. `applyDocumentLanguage()` writes `html.lang`, `html.dir`, and the active font stack.
- `LanguageSwitcher` handles AR/EN, `aria-pressed`, and direction-aware arrow keys.
- Translation resources are plain nested objects. No strict generated key types exist, so new keys must be added identically to both locales and verified by browsing the page.
- Arabic copy must be natural and professionally written; user-facing strings must never be produced by branching on the active language outside translation resources.

## 6. Files that need modification

| File | Planned change |
| --- | --- |
| `src/routes/publicRoutes.tsx` | Replace only the homepage `RoutePlaceholder` element with `HomePage`. Keep all other public routes and placeholders unchanged. |
| `src/i18n/locales/en.ts` | Extend the existing `public` namespace with `home.*` English copy. |
| `src/i18n/locales/ar.ts` | Extend the existing `public` namespace with matching `home.*` Arabic copy. |

Potential small backward-compatible changes to shared files will be made only if needed by QA and will be explicitly documented. `PublicLayout`, `PublicNavbar`, `PublicFooter`, `PublicMobileMenu`, `WhatsAppLink`, `routePaths`, `brand.ts`, `applyBrand.ts`, `AppRoutes.tsx`, coach files, client files, and `package.json` are expected to remain unchanged.

## 7. New files that are justified

| File | Purpose |
| --- | --- |
| `docs/reports/TASK_07_PRE_IMPLEMENTATION_AUDIT.md` | Mandatory audit (this document). |
| `docs/reports/TASK_07_IMPLEMENTATION_REPORT.md` | Required final implementation report. |
| `src/pages/public/HomePage.tsx` | Composes the homepage sections in order under the existing layout. |
| `src/pages/public/home/HomeSectionHeading.tsx` | Shared, accessible section eyebrow/title/description pattern. |
| `src/pages/public/home/HomeHero.tsx` | Editorial hero, CTAs, and coach media area. |
| `src/pages/public/home/CoachPortraitPlaceholder.tsx` | Clearly labelled, CSS-only reserved area for the future real photograph. |
| `src/pages/public/home/BrandIntroduction.tsx` | Concise brand/philosophy introduction without invented biography claims. |
| `src/pages/public/home/TrainingServices.tsx` | Online, offline, and individualized coaching overview. |
| `src/pages/public/home/ProgramsPreview.tsx` | Honest high-level preview with a link to `/programs`. |
| `src/pages/public/home/TransformationsPreview.tsx` | Neutral coming-soon preview with a link to `/transformations`; no fabricated results. |
| `src/pages/public/home/TestimonialsPreview.tsx` | Honest empty state; no invented quote, name, rating, or person. |
| `src/pages/public/home/WhatsAppConversion.tsx` | Dedicated WhatsApp conversion band using `WhatsAppLink`. |

No new asset, route definition, i18next instance, metadata library, or dependency is justified.

## 8. Potential risks and implementation decisions

### Risks

1. **Portrait misinterpretation:** CSS-only geometry must read as an intentional placeholder, never as a generated or stock person presented as Shihab. A visible translated label will state that the official photograph is reserved for this area.
2. **Fabrication risk:** Transformation and testimonial sections must stay empty/neutral until verified content exists. Program copy must describe the coaching process at a high level, not invent packages, prices, durations, outcomes, or names.
3. **RTL mirroring:** Decorative accents, borders, arrows, and spacing must work in both directions. Use logical utilities such as `ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`, and avoid `left`/`right` assumptions.
4. **Arabic text density:** Long Arabic strings can wrap more than English at 360px. Use responsive type, `min-w-0`, flexible grids, and no fixed-height text containers.
5. **Layout boundary:** `PublicLayout` constrains content to `max-w-7xl` with responsive padding. The homepage will be designed within that container rather than changing the shared layout or forcing a fragile negative-margin full-bleed effect.
6. **WhatsApp correctness:** All links must go through `WhatsAppLink`, which derives `https://wa.me/201024820805` from `brand.whatsappNumber`; prefilled messages must come from the active locale and be URL-encoded by `buildWhatsAppUrl`.
7. **Motion:** Only restrained hover/transition effects are appropriate; reduced-motion users must not receive distracting animation. No infinite or large animation library will be added.
8. **Verification limits:** There is no automated test script in `package.json`. Typecheck, lint, and build are mandatory; browser QA will be reported only if CDP automation is actually run and successful.

### Decisions

- Extend the existing `public` i18n namespace with a nested `home` object instead of creating a second namespace.
- Replace only the homepage route element; preserve every other public route and placeholder.
- Preserve `PublicLayout` and the Task 06A shell. Header and footer refinements will be limited to what is needed for homepage integration and accessibility.
- Use semantic landmarks and a clear heading hierarchy: one `<h1>` in the hero, `<h2>` for main sections, and `<h3>` only for subordinate cards/steps.
- Use `WhatsAppLink` for every WhatsApp CTA and the existing `LanguageSwitcher` for every language control.
- Use the existing global title/description mechanism; no route-level metadata framework will be introduced.
- Use `EmptyState` for testimonials and a deliberately neutral preview for transformations. Both will be easy to replace with verified content later.
- Keep the coach media area as a labelled, CSS-only placeholder with a stable wrapper/aspect ratio so a real photograph can be dropped in later with minimal change.

No genuine blocker was found. Implementation may proceed.
