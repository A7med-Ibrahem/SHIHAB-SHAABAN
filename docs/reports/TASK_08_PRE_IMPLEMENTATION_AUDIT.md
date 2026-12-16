# Task 08 — About Shihab: Pre-Implementation Audit

Status: **PHASE 01 COMPLETE — implementation not started**
Date: 2026-12-01
Scope: Public About page only (`/about`). No services, programs, transformations, testimonials, pricing, contact, coach, client, auth, backend, or payment work.
Authorization: Phase 01 audit only. Implementation is blocked pending explicit human approval.

---

## A. Existing architecture findings

### A.1 Project and scripts

The project is a Vite + React 19 + TypeScript single-page application. Relevant installed dependencies are `react-router-dom` 7, `i18next` 27, `react-i18next` 18, `lucide-react` 1, and Tailwind CSS 4 through `@tailwindcss/vite`.

Available scripts, verified from `package.json`:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Vite development server |
| `npm run build` | `tsc -b && vite build` |
| `npm run preview` | Preview the production build |
| `npm run typecheck` | `tsc -b` |
| `npm run lint` | `eslint .` |
| `npm run lint:fix` | `eslint . --fix` |

There is no test runner, no browser-automation dependency, and no animation library. Browser QA must therefore be performed manually or with tooling that is actually available at implementation time.

The `@/` import alias is already configured and should be used for new imports.

### A.2 Routing

`src/routes/routePaths.ts` is the single source of public paths, including `about: '/about'`.

`src/routes/AppRoutes.tsx` mounts all entries from `publicRoutes` inside `PublicLayout`. `/login` is registered separately through `GuestRoute`. Coach and client routes are separately guarded and are outside this task.

`src/routes/publicRoutes.tsx` currently registers the About route as:

```tsx
placeholderRoute({ key: 'about', path: paths.about, titleKey: 'navigation:about' })
```

`placeholderRoute` renders `RoutePlaceholder`, which displays a single translated `h1` and an optional description. Only this route entry needs to change for Task 08. The route key and path must remain `about` and `/about`.

### A.3 Public shell

`src/layouts/public/PublicLayout.tsx` renders:

1. `PublicNavbar`
2. `main#main-content` with `mx-auto w-full max-w-7xl flex-1 px-4 py-10 text-start sm:px-6 sm:py-12 lg:px-8`
3. `Outlet`
4. `PublicFooter`

The shell is complete from Task 06A and must be preserved. Its `max-w-7xl` container is the existing public width contract; the About page should work inside it rather than introduce a new full-bleed shell.

`PublicNavbar` already provides a skip link to `#main-content`, a sticky header, the wordmark, route-derived navigation, `LanguageSwitcher`, login, WhatsApp CTA, and the mobile menu trigger. `PublicMobileMenu` uses the existing `Dialog` primitive, which already handles Escape, focus trapping, focus restoration, scroll lock, and backdrop close.

`PublicFooter` already provides brand information, quick links, coaching service labels, WhatsApp contact, honest social labels without invented URLs, and a dynamic copyright year.

### A.4 Homepage implementation

Task 07 replaced the homepage placeholder with a composed page:

```tsx
// src/pages/public/HomePage.tsx
<div className="flex flex-col gap-14 sm:gap-20">
  <HomeHero />
  <BrandIntroduction />
  <TrainingServices />
  <ProgramsPreview />
  <TransformationsPreview />
  <TestimonialsPreview />
  <WhatsAppConversion />
</div>
```

The homepage establishes the public editorial pattern that Task 08 should extend:

- One section component per concern.
- Section heading pattern with eyebrow, `h2`, and optional description.
- Asymmetric two-column grids with `minmax(0, …)`.
- Semantic `<section aria-labelledby>` wrappers with unique title IDs.
- Reserved media figure instead of a fake photograph.
- Numbered editorial lists and vertical rules rather than a wall of identical cards.
- Honest empty/neutral states where verified content is unavailable.
- Full-width mobile CTAs that become inline at `sm`.
- `min-h-10` control sizing, `focus-visible:shadow-focus`, and `motion-reduce:transition-none` on interactive elements.

The homepage must not be redesigned or structurally refactored for Task 08.

### A.5 Localization

There is exactly one i18next instance in `src/i18n/index.ts`, created with `createInstance()` and initialized once with `initReactI18next`.

Registered namespaces in `src/i18n/namespaces.ts`:

```ts
['translation', 'common', 'navigation', 'language', 'brand', 'ui', 'public', 'coach', 'client']
```

The `public` namespace already contains:

- Public shell strings.
- Navigation-adjacent labels.
- WhatsApp labels and prefilled messages.
- Service labels.
- The complete homepage copy tree under `public.home`.

No About-specific namespace or copy tree exists yet.

`src/i18n/documentLanguage.ts` is the only layer that writes `lang`, `dir`, and the active font stack to the document. It runs once at startup and again on language changes. The About page must not manipulate document direction itself.

`src/i18n/locale.ts` stores the selected locale under `shihab-language`, normalizes values such as `ar-EG`, and defaults to English on first visit. English is `ltr`; Arabic is `rtl` with `ar-EG` formatting.

### A.6 Brand configuration and design tokens

`src/config/brand.ts` is the single source of truth for:

- Brand name: `SHIHAB SHAABAN`
- Descriptor: `PERSONAL TRAINING & FITNESS COACHING`
- Colors: background `#101010`, surface `#2A2A2A`, primary red `#D62828`, text `#F5F5F5`, plus extended palette values
- Typography: Montserrat for English, Cairo for Arabic
- Spacing, radius, and shadow scales
- WhatsApp number: `+201024820805`

`src/utils/applyBrand.ts` publishes the tokens as CSS custom properties before React renders and also sets the global document title and meta description.

`src/styles/index.css` contains the Tailwind 4 `@theme inline` bridge from CSS variables to utilities, global base styles, `:focus-visible`, selection styling, and dark `color-scheme`. It does not contain About-specific styles or animation keyframes.

No second token file, typography system, Tailwind configuration, or global style rebuild is warranted.

### A.7 WhatsApp utilities

`src/config/whatsapp.ts` derives the base URL from the brand configuration:

```ts
const numericNumber = brand.whatsappNumber.replace(/[^\d]/g, '')
export const whatsappBaseUrl = `https://wa.me/${numericNumber}`
export function buildWhatsAppUrl(message?: string): string {
  if (!message) return whatsappBaseUrl
  return `${whatsappBaseUrl}?text=${encodeURIComponent(message)}`
}
```

`src/components/common/public/WhatsAppLink.tsx` already:

- Builds the URL with `buildWhatsAppUrl(message)`.
- Opens in a new tab with `target="_blank"`.
- Sets `rel="noopener noreferrer"`.
- Adds a descriptive `aria-label` composed from the visible label, the translated WhatsApp label, and the translated “opens in a new tab” text.
- Supports `cta` and `text` variants.
- Applies existing focus, hover, and reduced-motion behavior.
- Accepts a `className` for sizing/placement.

Task 08 must reuse this component and must not duplicate URL-building logic or hardcode the number.

### A.8 Metadata

Current metadata behavior is global only:

- `index.html` has an empty `<title>`.
- `applyBrandToDocument(brand)` runs at startup and sets `document.title = brand.name`, `meta[name="theme-color"]`, and `meta[name="description"]` to the brand name and descriptor.
- There is no route-specific metadata mechanism, no metadata component, and no `<Helmet>`-style dependency.

A localized About title and description therefore require a small, documented architectural addition. See section J.

### A.9 Assets

- `src/assets/` exists but contains only `.gitkeep`.
- `public/images/coach/` exists but contains only `.gitkeep`.
- `public/images/exercises/`, `public/images/transformations/`, and `public/logo/` are also reserved with `.gitkeep` only.
- No Shihab photographs, client images, or brand image assets exist.

The existing homepage handles this honestly with a CSS-only reserved portrait figure (`CoachPortraitPlaceholder`) rather than a stock or generated person.

### A.10 Reports and prior conventions

Task 07 reports are available and establish the expected quality bar:

- `docs/reports/TASK_07_PRE_IMPLEMENTATION_AUDIT.md`
- `docs/reports/TASK_07_IMPLEMENTATION_REPORT.md`

Task 07 reports document typecheck, lint, build, dev/preview QA, five viewports, EN/AR, overflow checks, WhatsApp verification, console checks, and screenshot evidence conventions. Task 08 should follow the same reporting discipline.

The project is not a git repository, so there is no branch or commit state to rely on for rollback.

---

## B. Relevant existing files

| File | Relevance to Task 08 | Expected action |
| --- | --- | --- |
| `package.json` | Scripts and dependency inventory. No new dependencies should be needed. | Unchanged |
| `src/routes/publicRoutes.tsx` | About is currently a placeholder route. | Replace only the About entry |
| `src/routes/routePaths.ts` | Provides `routePaths.public.about` and `routePaths.public.services`. | Unchanged |
| `src/routes/AppRoutes.tsx` | Mounts `publicRoutes` inside `PublicLayout`. | Unchanged |
| `src/routes/placeholderRoute.tsx` | Current About registration helper. | Unchanged; About stops using it |
| `src/components/common/RoutePlaceholder.tsx` | Current rendered About placeholder. | Unchanged; no longer rendered at `/about` |
| `src/layouts/public/PublicLayout.tsx` | Public shell and content width. | Unchanged |
| `src/components/common/public/PublicNavbar.tsx` | Header, skip link, active About state, language switch, WhatsApp CTA. | Unchanged |
| `src/components/common/public/PublicMobileMenu.tsx` | Mobile navigation and focus behavior. | Unchanged |
| `src/components/common/public/PublicFooter.tsx` | Footer and public links. | Unchanged |
| `src/components/common/public/publicNavigation.ts` | Single source of public nav/footer links. | Unchanged |
| `src/components/common/public/WhatsAppLink.tsx` | Accessible WhatsApp CTA. | Reuse unchanged |
| `src/components/common/LanguageSwitcher.tsx` | AR/EN switching. | Unchanged |
| `src/config/brand.ts` | Brand facts, tokens, WhatsApp number. | Unchanged |
| `src/config/whatsapp.ts` | Centralized WhatsApp URL construction. | Unchanged |
| `src/utils/applyBrand.ts` | Global tokens, title, description. | Unchanged unless metadata proposal is approved |
| `src/styles/index.css` | Tailwind token bridge and global base styles. | Unchanged by default |
| `src/i18n/index.ts` | Single i18next instance. | Unchanged |
| `src/i18n/namespaces.ts` | Registered namespaces. | Unchanged under the recommended plan |
| `src/i18n/documentLanguage.ts` | Global `lang` / `dir` / font handling. | Unchanged |
| `src/i18n/locales/en.ts` | English public copy. | Add `public.about` subtree |
| `src/i18n/locales/ar.ts` | Arabic public copy. | Add `public.about` subtree |
| `src/pages/public/HomePage.tsx` | Composition convention to mirror. | Unchanged |
| `src/pages/public/home/HomeSectionHeading.tsx` | Existing editorial heading pattern. | Reuse; conditional backward-compatible prop only if QA requires it |
| `src/pages/public/home/CoachPortraitPlaceholder.tsx` | Existing reserved-photo treatment and contract. | Reference only; do not modify |
| `src/pages/public/home/*` | Section patterns, CTA classes, editorial grids. | Reference only; do not modify |
| `src/components/ui/index.ts` | Shared primitives inventory. | Unchanged |
| `src/components/ui/empty-state/EmptyState.tsx` | Existing honest empty-state primitive. | May be reused if an honest empty state is needed |
| `src/components/ui/button/Button.tsx` | Existing button primitive. | Likely unnecessary for links; use link/anchor styling consistent with homepage |
| `public/images/coach/.gitkeep` | Reserved coach image directory. | Use as documented future asset location; do not add fake images |

---

## C. Existing components suitable for reuse

| Existing asset | Reuse in Task 08 | Notes |
| --- | --- | --- |
| `PublicLayout` | Wraps the About route automatically. | Do not change container width or padding |
| `PublicNavbar` / `PublicMobileMenu` | Public navigation and active About state. | The About nav item already points to `/about` |
| `PublicFooter` | Public footer. | Unchanged |
| `LanguageSwitcher` | Existing AR/EN control. | No second switcher |
| `WhatsAppLink` | All About WhatsApp CTAs. | Number, `target`, `rel`, and accessible label are already handled |
| `buildWhatsAppUrl` | URL construction underneath `WhatsAppLink`. | Do not reimplement |
| `routePaths` | About anchor and services link. | No hardcoded route strings |
| `HomeSectionHeading` | Editorial eyebrow/title/description. | Reuse where its layout fits; see risk N.2 regarding Arabic letter-spacing |
| `CoachPortraitPlaceholder` | Reference for the reserved-media contract. | Do not modify; create an About-specific equivalent with variants |
| `EmptyState` | Only if a section legitimately needs an honest empty state. | About should not display a generic empty state as a substitute for content |
| Existing Tailwind token utilities | Colors, typography, spacing, radii, shadows. | No new token file |
| `brand` | Confirmed facts and design values. | No duplicated brand values |
| `useTranslation('public')` | All About copy. | No hardcoded user-facing JSX strings |
| Global `:focus-visible` and `motion-reduce` conventions | Accessibility and motion. | Preserve |

No Task 05 primitive needs to be reimplemented. `Button` is a form-oriented primitive; for navigation and external links, the established public pattern is a styled `<a>` / `Link` / `WhatsAppLink`, which should continue.

---

## D. Proposed About page architecture

### D.1 Composition

`AboutPage` should mirror `HomePage`:

```tsx
export function AboutPage() {
  return (
    <div className="flex flex-col gap-14 sm:gap-20">
      <AboutHero />
      <CoachIntroduction />
      <TrainingPhilosophy />
      <CoachingApproach />
      <TrainingFormats />
      <TrainingForEveryone />
      <WhyChooseShihab />
      <AboutCTA />
    </div>
  )
}
```

The page remains inside `PublicLayout` and inherits `max-w-7xl`, responsive padding, `text-start`, and the public shell.

### D.2 Section sequence and layout intent

| # | Section | Primary layout | Heading level | Key content |
| --- | --- | --- | --- | --- |
| 01 | About hero | Asymmetric two-column at `lg`; text first, portrait second; stacked on mobile | `h1` | Eyebrow, three-line headline, supporting copy, primary WhatsApp CTA, secondary anchor to story, reserved hero portrait |
| 02 | Coach introduction / My story | Asymmetric two-column; portrait and narrative; mobile stacks | `h2` + `h3` for metadata labels | Short lead, longer editable narrative, confirmed-facts metadata block, reserved story portrait |
| 03 | Training philosophy | Editorial rows or asymmetric grid, not identical cards | `h2` + `h3` per principle | Four principles: Individual Approach, Consistency, Structured Training, Sustainable Lifestyle; optional reserved philosophy visual |
| 04 | Coaching approach | Connected vertical numbered progression (`<ol>`) with a start border | `h2` + `h3` per step | 01 Understand goals, 02 Build plan, 03 Follow progress, 04 Improve consistently |
| 05 | Online and offline coaching | Two equal editorial feature blocks; stacked on mobile, two columns at `lg` | `h2` + `h3` per format | Online and offline descriptions, restrained icon, reserved image per format, separate WhatsApp CTAs |
| 06 | Training for everyone | Centered or narrow editorial band | `h2` | Inclusive language for men and women; individual goals, experience, and lifestyle; no medical claims |
| 07 | Why train with Shihab | Asymmetric heading + values list; sticky heading only if it does not cause overflow | `h2` | Individual attention, clear structure, consistency/accountability, practical guidance, long-term development |
| 08 | Final WhatsApp CTA | Conversion band following the homepage `WhatsAppConversion` pattern | `h2` | Closing headline, supporting copy, WhatsApp CTA, optional secondary link to `/services` |

### D.3 Hero details

- Eyebrow: editorial overline, brand red, uppercase only where appropriate for the active script.
- Headline: three short lines. Proposed English direction: “BUILD STRENGTH. BUILD CONFIDENCE. BECOME BETTER.” Arabic must be a professional adaptation, not a literal word-for-word translation.
- Supporting copy: training as structured habit-building, not a generic routine.
- Primary CTA: `WhatsAppLink` with a localized About hero message.
- Secondary CTA: semantic anchor to `#about-story`, not a decorative button. The story section must include `scroll-mt-20` or `scroll-mt-24` so the sticky navbar does not cover its heading.
- Reserved hero portrait: the largest media reservation on the page, with an asymmetric accent rule matching the homepage’s editorial language.
- The hero is the only place with an `h1`.

### D.4 Story details

- The narrative must be explicitly temporary editorial copy and must not state birthplace, education, certifications, employers, competition history, exact years of experience, or personal achievements.
- The metadata block should use only confirmed facts:
  - Focus: individual coaching
  - Formats: online and offline
  - Audience: men and women
- If future verified facts are supplied, they can replace the metadata values without changing component structure.
- The longer narrative should be split into editable paragraphs, not one giant string, so real biography text can be dropped in later.

### D.5 Philosophy details

Four principles with title, short description, and restrained Lucide icon:

1. Individual Approach
2. Consistency
3. Structured Training
4. Sustainable Lifestyle

Visual treatment: numbered editorial rows with divider lines, or a structured asymmetric grid. Avoid four identical cards. Icons are decorative and must be `aria-hidden="true"`.

### D.6 Approach details

Use a semantic ordered list with a visible connecting line (`border-s`) and numbered markers. This gives real progression and works in RTL because it uses logical properties.

Steps:

1. Understand Your Goals
2. Build Your Plan
3. Follow Your Progress
4. Improve Consistently

Copy must not imply an implemented monitoring dashboard, automated check-ins, or a feature that does not exist. Describe the coaching conversation and process, not software capabilities.

### D.7 Formats details

Two blocks of equal visual importance:

- Online coaching: remote coaching, individualized planning, structured guidance, progress follow-up subject to actual service configuration.
- Offline coaching: in-person training, direct coaching interaction, structured workout guidance, individualized training approach.

Each block gets a reserved image, a short feature list, and a WhatsApp CTA. No locations, gym names, prices, schedules, availability, or session durations.

### D.8 Training for everyone details

A single confident inclusive statement plus supporting points about goals, experience level, and lifestyle. The copy should address men and women naturally without stereotyping, and should not claim medical, rehabilitation, or specialized clinical services.

### D.9 Why train with Shihab details

Use an editorial value list rather than testimonials or statistics. Themes: individual attention, clear structure, consistency and accountability, practical guidance, long-term development. No client counts, ratings, testimonials, transformation statistics, or success percentages.

### D.10 Final CTA details

Follow the homepage conversion-band pattern:

- Eyebrow, closing headline, short supporting copy.
- Primary `WhatsAppLink`.
- Optional secondary `Link` to `routePaths.public.services`.
- No payment gateway, checkout, or subscription flow.

---

## E. Proposed component structure

### E.1 Tree

```text
src/pages/public/
├── AboutPage.tsx
└── about/
    ├── aboutContent.ts
    ├── aboutContent.types.ts
    ├── AboutSectionHeading.tsx
    ├── AboutImagePlaceholder.tsx
    └── components/
        ├── AboutHero.tsx
        ├── CoachIntroduction.tsx
        ├── TrainingPhilosophy.tsx
        ├── CoachingApproach.tsx
        ├── TrainingFormats.tsx
        ├── TrainingForEveryone.tsx
        ├── WhyChooseShihab.tsx
        └── AboutCTA.tsx
```

This mirrors the existing `HomePage.tsx` + `home/` convention. Placing `AboutPage.tsx` at `src/pages/public/about/AboutPage.tsx` would also work, but `src/pages/public/AboutPage.tsx` is more consistent with the current codebase.

### E.2 Responsibilities

| Component | Responsibility | Must not do |
| --- | --- | --- |
| `AboutPage` | Compose the eight sections and page-level metadata hook (if approved) | Hold section business logic or long copy |
| `AboutHero` | Hero presentation, `h1`, primary WhatsApp CTA, story anchor, hero image reservation | Duplicate WhatsApp URL logic |
| `CoachIntroduction` | Story narrative, confirmed-facts block, story image reservation | Invent biography or credentials |
| `TrainingPhilosophy` | Four principles and philosophy visual reservation | Render four identical generic cards |
| `CoachingApproach` | Four-step semantic progression | Imply nonexistent software features |
| `TrainingFormats` | Online and offline blocks, feature lists, per-format CTAs, image reservations | Invent locations, prices, schedules, or availability |
| `TrainingForEveryone` | Inclusive brand messaging | Make medical or outcome claims |
| `WhyChooseShihab` | Editorial value proposition | Invent testimonials, counts, ratings, or results |
| `AboutCTA` | Final conversion band and services link | Introduce payments |
| `AboutSectionHeading` | Optional About-local wrapper around the existing heading pattern | Duplicate the homepage heading if `HomeSectionHeading` can be reused directly |
| `AboutImagePlaceholder` | Stable reserved-media figure with variant, aspect ratio, label, and note | Use stock/generated people or broken image URLs |
| `aboutContent` | Structural constants: section IDs, ordered keys, icon keys, image metadata, CTA/message keys | Store translated copy or JSX |
| `aboutContent.types` | Types for the content configuration | Contain runtime logic |

### E.3 Heading-ID contract

| Section | Title ID | Anchor |
| --- | --- | --- |
| Hero | `about-hero-title` | — |
| Story | `about-story-title` | `about-story` |
| Philosophy | `about-philosophy-title` | — |
| Approach | `about-approach-title` | — |
| Formats | `about-formats-title` | — |
| Everyone | `about-everyone-title` | — |
| Why | `about-why-title` | — |
| Final CTA | `about-cta-title` | — |

Each section uses `<section aria-labelledby="…">`. The story section uses `id="about-story"` plus `scroll-mt-24`.

---

## F. Proposed content configuration

### F.1 Principle

- Translatable user-facing copy belongs in i18next, not in TypeScript string literals.
- Structural, non-translatable data belongs in `aboutContent.ts`: order, IDs, icon keys, image ratios, asset paths, and translation-key references.
- This keeps components declarative and prevents repeated hardcoded content.
- It also avoids putting React elements or translated strings inside a plain TypeScript config.

### F.2 Proposed `aboutContent.types.ts`

```ts
export type AboutIconKey =
  | 'individual'
  | 'consistency'
  | 'structure'
  | 'lifestyle'
  | 'goals'
  | 'plan'
  | 'progress'
  | 'improve'
  | 'online'
  | 'offline'

export interface AboutTextEntry {
  readonly id: string
  readonly titleKey: string
  readonly descriptionKey: string
  readonly icon?: AboutIconKey
}

export interface AboutImageReservation {
  readonly id: string
  readonly labelKey: string
  readonly noteKey: string
  readonly aspect: 'portrait' | 'story' | 'landscape'
  readonly assetPath: string
  readonly objectPosition: string
}

export interface AboutWhatsAppAction {
  readonly id: string
  readonly labelKey: string
  readonly messageKey: string
}
```

### F.3 Proposed `aboutContent.ts`

The file should export:

- `aboutSectionIds` — section and anchor IDs.
- `philosophyPrinciples` — four `AboutTextEntry` values.
- `coachingSteps` — four `AboutTextEntry` values with display numbers.
- `trainingFormats` — two entries with per-format keys, points, and CTA references.
- `everyonePoints` — three inclusive-message points.
- `whyShihabValues` — five value entries.
- `imageReservations` — five image reservations with aspect, asset path, and object position.
- `aboutWhatsAppActions` — hero, online, offline, and final CTA label/message key pairs.
- `ABOUT_CONTENT_STATUS` and source comments marking temporary editorial copy.

Example shape:

```ts
/** TEMPORARY EDITORIAL COPY: copy lives under public.about and is replaceable. */
export const ABOUT_CONTENT_STATUS = 'temporary-editorial' as const

export const philosophyPrinciples: readonly AboutTextEntry[] = [
  {
    id: 'individual',
    icon: 'individual',
    titleKey: 'about.philosophy.principles.individual.title',
    descriptionKey: 'about.philosophy.principles.individual.description',
  },
  // …
]
```

### F.4 Content honesty matrix

| Category | Content | Treatment |
| --- | --- | --- |
| Confirmed brand facts | Brand name, coach name, WhatsApp number, online/offline formats, men/women audience, WhatsApp as contact channel, no online payment | May be stated as fact; derive values from config/translations |
| Temporary editorial copy | Hero headline, story narrative, philosophy descriptions, approach descriptions, inclusive messaging, value proposition, CTA copy | Allowed, but marked as temporary in source and translations |
| Unknown personal information | Years of experience, certifications, education, employers, competition history, personal achievements | Do not render. Keep out of factual statements. Optionally document as pending confirmation in source comments |
| Unknown service information | Locations, gyms, prices, schedules, availability, session durations, program names | Do not render |
| Unverified social proof | Client counts, testimonials, ratings, transformations, success statistics | Do not render |
| Images | Official Shihab photographs | Reserved CSS placeholders only; no stock or generated person |

### F.5 Copy outline

| Section | Copy intent | Constraint |
| --- | --- | --- |
| Hero | Strength, confidence, long-term improvement | No measurable claims or credentials |
| Story | Why structured training and individual guidance matter | No biography facts, no exact years, no certifications |
| Philosophy | Four principles of the coaching mindset | No guaranteed outcomes |
| Approach | Four-step coaching journey | No implied software or monitoring features |
| Formats | Online and offline are both real coaching paths | No locations, schedules, prices, or availability |
| Everyone | Men and women are both served with individual respect | No stereotypes, no medical claims |
| Why Shihab | Values and working style | No testimonials, counts, ratings, or results |
| Final CTA | Invite a WhatsApp conversation | No payment gateway |

Arabic copy must be written as a natural professional adaptation, not a literal translation. English and Arabic should carry the same intent and section structure without forcing identical sentence lengths.

---

## G. Proposed translation organization

### G.1 Namespace decision

**Recommendation: reuse the existing `public` namespace and add a `public.about` subtree.**

Reasons:

- The namespace layer is organized by application area, not by route. `public` already owns the shell, homepage, WhatsApp, and service labels.
- The public shell and About page should share the same WhatsApp label conventions and brand language.
- Adding a new `about` namespace would require changing `namespaces.ts` and both locale roots without a concrete benefit.
- The About page is a single public route, not a separate application area.

Alternative considered and rejected: a new `about` namespace. It would increase registration and maintenance surface and break the existing public-area grouping.

### G.2 Proposed key tree

```text
public.about
├── meta
│   ├── title
│   └── description
├── hero
│   ├── eyebrow
│   ├── titleFirst
│   ├── titleSecond
│   ├── titleThird
│   ├── description
│   ├── primaryCta
│   ├── secondaryCta
│   ├── mediaLabel
│   └── mediaNote
├── story
│   ├── eyebrow
│   ├── title
│   ├── lead
│   ├── paragraphs
│   │   ├── one
│   │   ├── two
│   │   └── three
│   ├── facts
│   │   ├── focusLabel / focusValue
│   │   ├── formatsLabel / formatsValue
│   │   └── audienceLabel / audienceValue
│   ├── mediaLabel
│   └── mediaNote
├── philosophy
│   ├── eyebrow
│   ├── title
│   ├── description
│   ├── principles
│   │   ├── individual / consistency / structure / lifestyle
│   │   │   ├── title
│   │   │   └── description
│   ├── mediaLabel
│   └── mediaNote
├── approach
│   ├── eyebrow
│   ├── title
│   ├── description
│   └── steps
│       ├── understand / build / follow / improve
│       │   ├── title
│       │   └── description
├── formats
│   ├── eyebrow
│   ├── title
│   ├── description
│   ├── online
│   │   ├── title
│   │   ├── description
│   │   ├── pointOne / pointTwo / pointThree
│   │   ├── cta
│   │   ├── mediaLabel
│   │   └── mediaNote
│   └── offline
│       ├── title
│       ├── description
│       ├── pointOne / pointTwo / pointThree
│       ├── cta
│       ├── mediaLabel
│       └── mediaNote
├── everyone
│   ├── eyebrow
│   ├── title
│   ├── description
│   └── points
│       ├── goals / experience / lifestyle
├── why
│   ├── eyebrow
│   ├── title
│   ├── description
│   └── values
│       ├── attention / structure / accountability / guidance / longTerm
├── cta
│   ├── eyebrow
│   ├── title
│   ├── description
│   ├── button
│   ├── note
│   └── secondary
└── whatsapp
    ├── heroLabel / heroMessage
    ├── onlineLabel / onlineMessage
    ├── offlineLabel / offlineMessage
    └── finalLabel / finalMessage
```

### G.3 Localization rules

- Every user-facing string comes from `t(...)`; no visible English or Arabic literals in JSX.
- Display numbers (`01`–`04`) may be generated, since they are structural and not language copy.
- The `SS` monogram is decorative and `aria-hidden`; the brand name comes from `brand:name`.
- Use logical Tailwind utilities: `text-start`, `border-s`, `border-e`, `ps-*`, `pe-*`, `ms-*`, `me-*`, `start-*`, `end-*`.
- Do not use physical left/right classes for directional layout.
- Avoid directional arrow icons that would need manual mirroring; use neutral icons or a downward anchor indicator.
- Avoid `text-justify`; it is poor for Arabic and can create uneven spacing.
- Ensure long Arabic paragraphs and headings can wrap with `break-words` and `min-w-0`.
- The About page must not set `dir` or `lang`; global document language handling remains authoritative.
- Arabic overline/eyebrow text should not receive aggressive Latin letter-spacing. See risk N.2.

### G.4 Parity requirement

English and Arabic must have identical key structures. Because the locale objects are not statically cross-checked, QA must include a manual key-parity check and a full EN/AR visual pass.

---

## H. Image reservation plan

### H.1 Principles

- No real Shihab photographs exist.
- No stock photograph, generated person, or other coach’s image may be used as Shihab.
- Placeholders must be intentional branded compositions, not empty boxes or broken image URLs.
- Containers must reserve space with aspect ratios to prevent layout shift.
- The placeholder is a stable contract: when a real asset arrives, replace only the inner composition with an `<img>` that fills the figure.
- Placeholder graphics are decorative and `aria-hidden`.
- Visible label and note text come from translations.
- Future images should use descriptive alt text when the actual image content is known.

### H.2 Reservations

| # | Location | Aspect | Desktop target | Mobile target | Object-fit / position | Expected asset path | Fallback |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Hero portrait | 4:5 | ~520 × 650 | Full width, ~min-h-96 | `object-cover`, `object-top` | `public/images/coach/about-hero.jpg` | Branded geometry, oversized `SS`, “reserved” note |
| 2 | Story portrait | 3:4 | ~440 × 587 | Full width, ~min-h-80 | `object-cover`, `object-top` | `public/images/coach/about-story.jpg` | Branded geometry, vertical accent rule |
| 3 | Philosophy visual | 4:3 | ~560 × 420 | Full width, ~min-h-56 | `object-cover`, `object-center` | `public/images/coach/about-philosophy.jpg` | Abstract grid/rule composition |
| 4 | Online coaching visual | 4:3 | ~520 × 390 | Full width, ~min-h-52 | `object-cover`, `object-center` | `public/images/coach/about-online.jpg` | Restrained editorial composition with format label |
| 5 | Offline coaching visual | 4:3 | ~520 × 390 | Full width, ~min-h-52 | `object-cover`, `object-center` | `public/images/coach/about-offline.jpg` | Restrained editorial composition with format label |

Exact pixel targets are layout guidance, not fixed heights. Actual sizing is controlled by the grid and aspect-ratio utilities. No fixed text-height containers.

### H.3 Proposed `AboutImagePlaceholder` contract

```tsx
interface AboutImagePlaceholderProps {
  readonly id: string
  readonly label: string
  readonly note: string
  readonly aspect: 'portrait' | 'story' | 'landscape'
  readonly assetPath: string
  readonly objectPosition?: string
  readonly className?: string
}
```

Behavior:

- Render a `<figure>` with the reserved aspect ratio and a minimum height so it never collapses.
- Render decorative geometry with `aria-hidden="true"`.
- Render a visible `<figcaption>` containing the label and the “official photograph reserved” note.
- Include a source comment documenting the future `<img>` replacement contract, `alt` policy, `loading`, and `decoding` strategy.
- Do not render an `<img>` until a real asset exists.
- `assetPath` is documentation/metadata, not a broken `src`.

Future image behavior (documented, not implemented):

- Hero image: `loading="eager"`, `fetchPriority="high"`, `decoding="async"`.
- Below-the-fold images: `loading="lazy"`, `decoding="async"`.
- Alt text: describe the actual visible content when known. For portraits, “Shihab Shaaban, personal fitness coach” is acceptable only once the real photograph is supplied.

### H.4 Image component reuse

Create one About-specific placeholder component with three aspect variants. Do not duplicate five near-identical figures. Do not modify the homepage `CoachPortraitPlaceholder`, because that would risk a Task 07 regression.

---

## I. WhatsApp integration plan

### I.1 Reuse

Use `WhatsAppLink` for every About CTA. It already supplies:

- `href={buildWhatsAppUrl(message)}`
- `target="_blank"`
- `rel="noopener noreferrer"`
- Descriptive `aria-label`
- `lucide-react` `MessageCircle` with `aria-hidden`
- Existing focus/hover/reduced-motion behavior

Do not modify `src/config/whatsapp.ts`, do not change `src/config/brand.ts`, and do not hardcode `201024820805` in any About component.

### I.2 CTA plan

| Location | Visible label key | Message key | Purpose |
| --- | --- | --- | --- |
| Hero primary CTA | `about.whatsapp.heroLabel` | `about.whatsapp.heroMessage` | Start a coaching conversation from the top of the page |
| Online format CTA | `about.whatsapp.onlineLabel` | `about.whatsapp.onlineMessage` | Ask about online coaching |
| Offline format CTA | `about.whatsapp.offlineLabel` | `about.whatsapp.offlineMessage` | Ask about offline coaching |
| Final CTA | `about.whatsapp.finalLabel` | `about.whatsapp.finalMessage` | Final conversion action |

The final CTA should use a localized prefilled message rather than an empty message, so the About page satisfies the “Arabic and English prefilled messages” requirement. The canonical destination remains the centralized base URL; `?text=` is only an encoded query addition.

### I.3 Verification

For every WhatsApp link, QA must parse the rendered `href` and verify:

- Origin is `https://wa.me`.
- Pathname is `/201024820805`.
- Any `text` query is correctly percent-encoded.
- `target` is `_blank`.
- `rel` contains both `noopener` and `noreferrer`.
- The accessible label includes the visible action, the translated contact label, and the translated new-tab notice.

If the final acceptance check requires the literal exact string `https://wa.me/201024820805` with no query, the final CTA can use `message=""` like the homepage conversion band, while the hero and format CTAs retain localized prefilled messages. This is the only open implementation choice in this section and should be confirmed in Phase 02.

### I.4 No payment behavior

No payment gateway, checkout, subscription, or pricing UI is introduced. Payment and subscription discussions remain on WhatsApp.

---

## J. SEO and metadata plan

### J.1 Current state

Metadata is global:

- `applyBrandToDocument(brand)` sets the title to `SHIHAB SHAABAN`.
- It sets a global meta description to the brand name and descriptor.
- It runs once at startup.
- No route updates the title or description afterward.
- No metadata dependency is installed.

### J.2 Recommended proposal

Add one small route-scoped hook: `src/hooks/useDocumentMetadata.ts`.

Contract:

```ts
useDocumentMetadata({ title, description })
```

Behavior:

- On mount and whenever the active language changes, set `document.title` and the existing `meta[name="description"]` content.
- On unmount, restore `brand.name` and the global brand description.
- Do not remove or replace `applyBrandToDocument`.
- Do not introduce a second metadata library or a competing document-title mechanism.
- Use `i18n.resolvedLanguage` (or the normalized resolved language) as an effect dependency so language switching updates the title and description.
- Use translation keys `public.about.meta.title` and `public.about.meta.description`.

Proposed metadata values:

| Locale | Title | Description |
| --- | --- | --- |
| English | `About Shihab Shaaban | SHIHAB SHAABAN` | A localized summary of Shihab’s coaching approach, online and offline formats, and WhatsApp contact. |
| Arabic | `عن شيهاب شعبان | SHIHAB SHAABAN` | A natural Arabic summary of the same intent. |

The description must not contain invented credentials or results.

### J.3 Why this is an architectural change

The existing mechanism is intentionally global and startup-only. Route-specific metadata cannot be achieved by translation changes alone. The hook is the smallest change that:

- Reuses the existing `meta[name="description"]` element.
- Preserves the existing brand identity.
- Avoids a second metadata framework.
- Supports both languages.
- Cleans up after leaving About.

Because this touches a new cross-cutting concern, it requires explicit approval in Phase 02.

### J.4 Fallback if route-specific metadata is rejected

If the hook is not approved, Task 08 keeps the existing global metadata unchanged. The page still has a correct `h1`, semantic structure, and localized content, but the browser title remains `SHIHAB SHAABAN` on all public routes. This limitation must be documented in the final report. No partial or duplicate title updates should be attempted.

### J.5 Canonical and social metadata

No canonical URL, Open Graph, Twitter card, sitemap, or structured-data mechanism exists. Task 08 should not invent one. Those belong to a separate SEO task unless explicitly approved.

---

## K. Responsive strategy

### K.1 Layout rules

- Mobile-first; base styles target 360 px.
- Use `min-w-0` on all flex/grid children that contain text or media.
- Use `break-words` on long headings and narrative paragraphs.
- Never use fixed heights for text containers.
- Media uses aspect ratios plus minimum heights, not fixed pixel heights.
- Use existing `PublicLayout` padding and `max-w-7xl`; do not introduce a new container.
- Use logical spacing and borders (`ps-*`, `pe-*`, `border-s`, `border-e`).

### K.2 Section behavior

| Section | Mobile | Tablet | Desktop |
| --- | --- | --- | --- |
| Hero | Single column, text then portrait; full-width CTAs | Same, larger padding | Two columns, text/portrait ~1.05/0.95; inline CTAs |
| Story | Portrait then narrative or narrative then portrait, single column | Single column with wider text | Asymmetric two columns |
| Philosophy | Single-column rows with numbers | Two-column rows if readable | Editorial row/grid with reserved visual |
| Approach | Vertical timeline | Vertical timeline | Vertical timeline with wider measure; no horizontal scroll |
| Formats | Two stacked blocks | Two stacked blocks | Two equal columns |
| Everyone | Narrow centered band | Narrow centered band | Narrow centered band |
| Why | Heading then values | Heading then values | Asymmetric heading + list |
| Final CTA | Stacked content and CTA | Stacked | Two columns like homepage conversion band |

### K.3 Mandatory viewport checks

- 360 × 800
- 390 × 844
- 768 × 1024
- 1024 × 768
- 1440 × 900

Each viewport must be checked in English and Arabic.

Acceptance at every viewport:

- `document.documentElement.scrollWidth <= document.documentElement.clientWidth`.
- No clipped headings, paragraphs, buttons, or metadata values.
- No overlapping sections or media.
- No broken or collapsed image reservations.
- All CTAs remain reachable and tappable.
- No text below a readable size.
- No horizontal scrolling inside nested lists or grids.
- No layout jump when switching language.

### K.4 Arabic-specific checks

- Long Arabic headings wrap naturally without clipping.
- Cairo line-height is sufficient for diacritics and descenders.
- Letter-spacing on overline text does not break Arabic joining.
- `border-s` and `ps-*` render on the correct side in RTL.
- Numbers and `SS` monogram remain legible without implying a false logo.
- WhatsApp and anchor CTAs remain aligned correctly.

---

## L. Accessibility strategy

### L.1 Structure

- Exactly one `h1`, in `AboutHero`.
- Each section is a `<section>` with `aria-labelledby` pointing to its visible title.
- Section titles are `h2`; principle, step, and format titles are `h3`.
- No heading level jumps.
- Eyebrows are paragraphs, not headings.
- The story anchor is a real `<a href="#about-story">`.
- The story section has `id="about-story"` and sufficient `scroll-mt` for the sticky navbar.

### L.2 Semantics and controls

- Use `<ul>` for principles, values, and format features.
- Use `<ol>` for the four-step coaching approach.
- Use `<figure>` and `<figcaption>` for reserved media.
- All links are real links; no clickable `<div>` or decorative button.
- `WhatsAppLink` supplies its own accessible label and new-tab notice.
- The secondary CTA points to an existing route; it must not be a dead link.
- Decorative icons and placeholder geometry are `aria-hidden="true"`.
- No `aria-label` duplicates visible text unnecessarily.

### L.3 Keyboard and focus

- Preserve the existing skip link to `#main-content`.
- All interactive elements are reachable by Tab in a logical order.
- Focus is always visible through the global `:focus-visible` rule and `focus-visible:shadow-focus`.
- The mobile menu remains the existing `Dialog` implementation.
- No focus traps are introduced by the About page.
- No hover-only information.

### L.4 Visual accessibility

- Reuse existing brand text colors with sufficient contrast against the dark surfaces.
- Do not use brand red as small body text on dark backgrounds without checking contrast.
- Use color plus structure, not color alone, to distinguish sections.
- Ensure CTA text and borders remain visible in both languages.
- Do not reduce text below the existing `text-caption` / `text-overline` scale for essential content.

### L.5 Motion

- Use existing CSS transitions only.
- Every transition includes `motion-reduce:transition-none` or the established equivalent.
- Do not add an animation library.
- Do not add scroll-triggered JavaScript reveal by default; it adds state/effects and risks layout shift.
- If Phase 02 approves a hero entrance, implement a single scoped CSS animation with a `prefers-reduced-motion` guard, not per-element animation.

### L.6 Language and direction

- The About page does not set `lang` or `dir`.
- `applyDocumentLanguage` remains authoritative.
- Switching language updates all copy and direction without reload.
- The page must be visually reviewed in both directions, not only checked through DOM attributes.

---

## M. Testing strategy

### M.1 Static checks

Run, and do not claim success without actual output:

```bash
npm run typecheck
npm run lint
npm run build
```

Also verify that `npm run build` produces a production bundle and that no new dependency was added.

### M.2 Content checks

- Confirm all eight sections are present at `/about`.
- Confirm exactly one `h1`.
- Confirm each section has an accessible name via `aria-labelledby`.
- Confirm every visible string is translated.
- Confirm English and Arabic key trees are structurally identical.
- Search the About source for hardcoded WhatsApp numbers, URLs, prices, locations, credentials, client counts, testimonials, ratings, and results.
- Confirm temporary editorial copy is marked in source comments.
- Confirm no stock or generated person image was added.

### M.3 Browser QA

Use both the development server and the production preview:

```bash
npm run dev
npm run preview
```

For each server and each locale (EN, AR), test the five mandatory viewports:

| Viewport | EN | AR |
| --- | --- | --- |
| 360 × 800 | Required | Required |
| 390 × 844 | Required | Required |
| 768 × 1024 | Required | Required |
| 1024 × 768 | Required | Required |
| 1440 × 900 | Required | Required |

Checks:

- All eight sections render in the intended order.
- Exactly one `h1`; heading hierarchy is correct.
- `document.documentElement.dir` is `ltr` for EN and `rtl` for AR.
- `document.documentElement.scrollWidth <= document.documentElement.clientWidth`.
- No clipped text, overlapping sections, collapsed media, or inaccessible CTAs.
- All WhatsApp links parse to `https://wa.me/201024820805` with only the optional encoded `text` query.
- All internal links resolve to existing routes.
- No broken images or failed asset requests.
- No console errors and no uncaught runtime exceptions.
- No regression to the navbar, mobile menu, language switcher, skip link, or footer.
- Language switch updates copy, direction, and metadata (if the metadata proposal is approved).
- Keyboard traversal and visible focus work through hero CTAs, the story anchor, format CTAs, the final CTA, navbar, and mobile menu.
- Reduced-motion emulation does not leave content hidden or broken.

If browser automation is unavailable, state that honestly. DOM assertions alone are not a substitute for visual review.

### M.4 Screenshot evidence

If screenshots are possible, store them under:

```text
docs/reports/task-08-evidence/
```

Suggested naming:

```text
en-360x800.png
en-390x844.png
en-768x1024.png
en-1024x768.png
en-1440x900.png
ar-360x800.png
ar-390x844.png
ar-768x1024.png
ar-1024x768.png
ar-1440x900.png
```

Capture dev and preview evidence where practical. Do not fabricate screenshots or claim visual review that did not happen.

### M.5 Metadata checks

If the hook is approved:

- About title and description are correct in EN and AR.
- Switching language updates both.
- Navigating back to `/` restores the global brand title and description.
- No duplicate meta description elements are created.

### M.6 Regression checks

- Homepage still renders all Task 07 sections.
- Public navigation active states still work.
- Mobile menu still traps/restores focus and closes on Escape.
- Language switcher still persists the locale.
- Coach and client layouts are untouched.
- `/login` remains separate from `PublicLayout`.

---

## N. Potential risks and conflicts

| # | Risk / conflict | Impact | Mitigation |
| --- | --- | --- | --- |
| N.1 | Route-specific metadata requires a new hook. | Architectural change outside the current global mechanism. | Documented proposal in section J; require explicit Phase 02 approval. Fall back to global metadata if rejected. |
| N.2 | Existing `HomeSectionHeading` applies `tracking-[0.16em]` to the eyebrow in both languages. | Aggressive letter-spacing can make Arabic eyebrow text look broken. | Reuse as-is first; if QA shows a problem, add a backward-compatible optional eyebrow class prop and pass normal tracking in Arabic. Re-test homepage after any shared-component change. |
| N.3 | English and Arabic locale objects are not statically cross-checked. | Missing keys could silently fall back to English. | Mirror key trees exactly; manually verify every Arabic section; consider a simple parity check during QA. |
| N.4 | Five image placeholders could look repetitive. | The page may feel like the same box repeated. | One reusable component with portrait/story/landscape variants and different decorative compositions. |
| N.5 | Placeholder aspect ratios can cause layout shift if implemented with fixed heights or missing dimensions. | Poor CLS and cropped future images. | Use `aspect-ratio` plus `min-h` guards; document future `object-fit` and `object-position`. |
| N.6 | WhatsApp prefilled messages add a `?text=` query. | An exact-string check for `https://wa.me/201024820805` could fail even though the destination is correct. | Verify origin and pathname, not raw string equality. If literal equality is required, use an empty message on the final CTA only. |
| N.7 | Long Arabic headings and narrative copy may overflow at 360 px. | Horizontal scroll or clipping. | Use `text-h2` at base rather than display size, `break-words`, `min-w-0`, and test 360 px in Arabic. |
| N.8 | `/services` is still a placeholder route. | The optional secondary CTA lands on a placeholder page. | It is an existing valid route; document as a known limitation. Do not build the services page in Task 08. |
| N.9 | No test runner or browser-automation dependency exists. | QA is manual unless tooling is added. | Do not add dependencies for Task 08; perform and document manual/browser QA honestly. |
| N.10 | The project is not a git repository. | No version-control rollback. | Keep changes narrow and list every modified file in the final report. |
| N.11 | Eagerly importing the About page increases the main bundle slightly. | Minor performance cost. | Keep the page dependency-free; report the observation. Do not introduce lazy loading inconsistently with the homepage unless measured and approved. |
| N.12 | Sticky navbar can cover the story anchor target. | Poor anchor navigation. | Add `scroll-mt-24` (or equivalent) to `#about-story`. |
| N.13 | Arabic Cairo typography can clip descenders at tight line heights. | Visual defects in headings. | Use existing typography scale and rely on the brand line heights; inspect Arabic at 360 px and large sizes. |
| N.14 | Adding motion could create layout shift or ignore reduced-motion preferences. | Accessibility and CLS regression. | Default to existing CSS transitions only; no JS reveal; gate any animation behind `prefers-reduced-motion`. |
| N.15 | Overlapping content or duplicated WhatsApp logic if shortcuts are taken. | Maintenance and consistency problems. | Centralize structural data, reuse `WhatsAppLink` and `buildWhatsAppUrl`, and keep components focused. |
| N.16 | Modifying shared homepage components could regress Task 07. | Homepage visual or behavior regression. | Prefer new About-local components; only make backward-compatible shared changes with explicit reason and homepage re-testing. |

### N.1 Scope boundary confirmation

Task 08 will not:

- Build the services, programs, transformations, testimonials, pricing, or contact pages.
- Change the homepage.
- Change coach or client dashboards.
- Change authentication, guards, layouts, or routing outside the About entry.
- Add a backend, database, messaging system, workout builder, nutrition calculator, or payment gateway.
- Add dependencies unless a concrete blocker is discovered and approved.

---

## O. Exact list of files expected to be created or modified

### O.1 Phase 01 (this audit)

Created:

- `docs/reports/TASK_08_PRE_IMPLEMENTATION_AUDIT.md`

No other file is created or modified in Phase 01.

### O.2 Phase 03 proposed creates (after approval)

| File | Purpose |
| --- | --- |
| `src/pages/public/AboutPage.tsx` | Page composition, mirroring `HomePage.tsx` |
| `src/pages/public/about/aboutContent.types.ts` | Content configuration types |
| `src/pages/public/about/aboutContent.ts` | Section IDs, ordered keys, icon keys, image metadata, WhatsApp action keys |
| `src/pages/public/about/AboutSectionHeading.tsx` | About-local heading wrapper, only if `HomeSectionHeading` cannot be reused cleanly |
| `src/pages/public/about/AboutImagePlaceholder.tsx` | Reusable reserved-media figure with portrait/story/landscape variants |
| `src/pages/public/about/components/AboutHero.tsx` | Section 01 |
| `src/pages/public/about/components/CoachIntroduction.tsx` | Section 02 |
| `src/pages/public/about/components/TrainingPhilosophy.tsx` | Section 03 |
| `src/pages/public/about/components/CoachingApproach.tsx` | Section 04 |
| `src/pages/public/about/components/TrainingFormats.tsx` | Section 05 |
| `src/pages/public/about/components/TrainingForEveryone.tsx` | Section 06 |
| `src/pages/public/about/components/WhyChooseShihab.tsx` | Section 07 |
| `src/pages/public/about/components/AboutCTA.tsx` | Section 08 |
| `src/hooks/useDocumentMetadata.ts` | Only if the metadata proposal in section J is approved |
| `src/pages/public/about/about.css` | Only if a scoped hero entrance animation is approved; otherwise not created |
| `docs/reports/TASK_08_IMPLEMENTATION_REPORT.md` | Phase 06 final report |
| `docs/reports/task-08-evidence/` + screenshots | Phase 05 evidence, only if screenshots are actually captured |

### O.3 Phase 03 proposed modifications (after approval)

| File | Change | Risk control |
| --- | --- | --- |
| `src/routes/publicRoutes.tsx` | Replace the About `placeholderRoute` with a direct `Route` rendering `AboutPage` | Preserve key and path; do not touch other routes |
| `src/i18n/locales/en.ts` | Add `public.about` subtree and mark temporary editorial copy | Mirror key structure exactly |
| `src/i18n/locales/ar.ts` | Add `public.about` subtree with natural Arabic copy | Mirror key structure exactly |
| `src/pages/public/home/HomeSectionHeading.tsx` | Conditional: add an optional eyebrow/title class prop if Arabic tracking or layout requires it | Backward-compatible default; re-test homepage |
| `src/styles/index.css` | Conditional: only if a global motion utility is approved; otherwise unchanged | Do not rebuild global styles |

### O.4 Explicitly unchanged

- `src/layouts/public/PublicLayout.tsx`
- `src/components/common/public/PublicNavbar.tsx`
- `src/components/common/public/PublicMobileMenu.tsx`
- `src/components/common/public/PublicFooter.tsx`
- `src/components/common/public/publicNavigation.ts`
- `src/components/common/public/WhatsAppLink.tsx`
- `src/components/common/LanguageSwitcher.tsx`
- `src/config/brand.ts`
- `src/config/whatsapp.ts`
- `src/utils/applyBrand.ts`
- `src/i18n/index.ts`
- `src/i18n/namespaces.ts`
- `src/i18n/documentLanguage.ts`
- `src/pages/public/HomePage.tsx`
- All homepage section components
- Coach and client layouts, pages, and components
- `src/routes/routePaths.ts` (About path already exists)
- `src/routes/AppRoutes.tsx`
- `src/routes/placeholderRoute.tsx`
- `src/components/common/RoutePlaceholder.tsx`
- `index.html`
- `package.json` / `package-lock.json`
- `public/images/coach/` (no fake image files)

---

## P. Confirmation that no source files were modified

At the time of this audit:

- No source file under `src/` was created, modified, or deleted.
- No route, translation, style, asset, layout, component, or configuration file was modified.
- No dependency was installed or removed.
- No image file was added.
- No homepage, coach, or client code was touched.
- The only file created in Phase 01 is this report:
  `docs/reports/TASK_08_PRE_IMPLEMENTATION_AUDIT.md`

The audit was based on direct inspection of the actual repository files, not filenames alone. The project is not a git repository, so this confirmation is based on the inspected file state rather than a commit diff.

---

## Approval gate

Phase 01 is complete.

Implementation must not begin until the human reviewer explicitly approves:

1. The proposed file structure.
2. Reusing the existing `public` i18n namespace with a new `public.about` subtree.
3. The content honesty boundaries and temporary editorial copy strategy.
4. The five image reservations and their asset paths.
5. The route-scoped metadata hook proposal, or the fallback to global metadata.
6. The WhatsApp CTA approach, including the final-CTA prefilled-message question.
7. Any conditional change to `HomeSectionHeading`.

After approval, proceed to Phase 02 planning, then Phase 03 implementation, Phase 04 quality checks, Phase 05 browser QA, and Phase 06 final report.
