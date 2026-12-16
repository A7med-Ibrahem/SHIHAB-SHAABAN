# Task 06A — Public Website Layout & Navigation: Pre-Implementation Audit

Status: **COMPLETE — implementation may begin**
Date: 2026-11-24
Scope: Public shell only (navbar, mobile navigation, footer, WhatsApp integration). No page content.

## 1. Existing public layout structure

`src/layouts/public/PublicLayout.tsx` is currently a minimal placeholder:

```tsx
<div className="relative flex min-h-screen flex-col bg-brand-background text-brand-text">
  <div className="absolute top-4 end-4 z-10">
    <LanguageSwitcher />
  </div>
  <main id="main-content" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 text-start sm:px-6 lg:px-8">
    <Outlet />
  </main>
</div>
```

Findings:

- The layout is a pathless layout route wrapper; it renders no header or footer.
- `LanguageSwitcher` is absolutely positioned in the top-inline-end corner. It will be replaced by the
  integrated navbar instance; no second switcher will be created.
- `main#main-content` already exists with responsive horizontal padding and `flex-1`, which is a
  useful anchor for a skip link and requires no structural rewrite.
- The layout root uses token utilities only (`bg-brand-background`, `text-brand-text`).

## 2. Existing route definitions

`src/routes/AppRoutes.tsx`:

- One `<Routes>` tree under one `<Route errorElement={<RouteErrorPage />}>`.
- `<Route element={<PublicLayout />}>{publicRoutes}</Route>` — pathless public layout.
- `/login` is registered **outside** `PublicLayout` (wrapped in `GuestRoute`).
- `/coach/*` and `/client/*` use protected layout routes and are out of scope.
- `/dev/components` is a dev-only sibling route created behind `import.meta.env.DEV`; it is
  deliberately **outside** `PublicLayout` and must stay that way.
- `*` renders `NotFoundPage`, also outside `PublicLayout`.

`src/routes/publicRoutes.tsx` registers: `index` (Home), `/about`, `/services`, `/programs`,
`/transformations`, `/testimonials`, `/pricing`, `/contact`.

`src/routes/routePaths.ts` already centralizes every one of these paths (including `/login`) under
`routePaths.public`. All new navigation must consume this object; no duplicate route strings.

Conclusion: no route-config change is needed. The navbar/footer will be mounted by `PublicLayout`
only, so login, coach, client, dev showcase and 404 keep their current shells.

## 3. Existing reusable components

`src/components/ui/` (Task 05) exports 17 primitives via `@/components/ui`:
`Avatar`, `Badge`, `Button`, `Card`, `Checkbox`, `Dialog`, `Dropdown`, `EmptyState`, `Input`,
`Select`, `Skeleton`, `Spinner`, `Switch`, `Tabs`, `Textarea`, `ToastProvider`/`useToast`, `Tooltip`.

Relevant findings:

- `Dialog` is a portal-based accessible modal with focus trap, focus restore, Escape handling,
  `document.body.style.overflow` locking, `inert`/`aria-hidden` on `#root`, backdrop close, and
  translated close label. It is a good fit for the mobile menu and removes the need for custom
  keyboard/scroll/focus code.
- `Button` renders a native `<button>` only (no `asChild` support). Navigation links and external
  WhatsApp links therefore need styled `<a>`/`<NavLink>` elements using the same token utilities,
  not `Button`.
- `LanguageSwitcher` (`src/components/common/LanguageSwitcher.tsx`) is complete: AR/EN buttons,
  `aria-pressed`, direction-aware arrow keys, single i18next instance, `setAppLocale()` persistence.
  It will be reused as-is in both navbar and mobile menu.
- `src/components/common/` currently contains only `LanguageSwitcher`, `RoutePlaceholder`, and
  `RouteErrorPage`. A new `public/` subfolder is appropriate.

## 4. Existing translation architecture

- Single i18next instance in `src/i18n/index.ts` (`i18next.createInstance()` + `initReactI18next`).
- `initialLocale` is read once from storage; `setAppLocale()` changes language and persists.
- Namespaces (`src/i18n/namespaces.ts`): `translation`, `common`, `navigation`, `language`, `brand`,
  `ui`. Locale files: `src/i18n/locales/en.ts`, `src/i18n/locales/ar.ts` (both `as const`).
- Public nav labels already exist: `navigation:home|about|services|programs|transformations|
  testimonials|pricing|contact|login`. English `pricing` renders as "Packages".
- `brand:name` and `brand:descriptor` already exist in both locales and read from `brand.ts`.
- `useDocumentLanguage()` in `AppProviders` synchronises `<html lang>` / `dir` and the active font
  stack. No new language logic is needed.

Decision: add a `public` namespace (registered in `namespaces.ts`) for shell-only copy (menu ARIA
labels, footer headings/description/services/contact, WhatsApp button labels and message text).
This follows the existing namespace convention without touching generic UI namespaces.

## 5. Existing design tokens

Single source: `src/config/brand.ts` → `applyBrandToDocument()` → `--brand-*` CSS variables →
`src/styles/index.css` `@theme inline` → Tailwind utilities. Confirmed available utilities:

- Colors: `brand-background(-secondary/-elevated)`, `brand-surface(-elevated/-muted)`,
  `brand-primary(-hover/-active/-subtle)`, `brand-text(-secondary/-muted/-inverse)`,
  `brand-border(-subtle/-strong)`.
- Typography: `text-display|h1|h2|h3|h4|body-large|body|body-small|caption|label|overline`.
- Spacing: 4px-based numeric scale (`gap-1`…`gap-20`, `px-*`, `py-*`).
- Radius: `rounded-sm|md|lg|xl|card|modal|full`.
- Elevation: `shadow-subtle|card|dropdown|modal|focus`.
- Fonts: `font-sans` resolves to Montserrat in English, Cairo in Arabic; `font-arabic` is Cairo.
- Global `:focus-visible` red outline and `motion-reduce` support already exist.

No token file or CSS theme change is required. No raw hex values will be used in new components.

## 6. Existing WhatsApp configuration

- `src/config/brand.ts` line 140 already stores `whatsappNumber: '+201024820805'`.
- `src/types/brand.ts` declares it as part of `BrandConfig`.
- `docs/design-system.md` documents it and explicitly says never to hardcode it.
- No `wa.me` URL, helper, or WhatsApp component exists anywhere in `src/`.

Conclusion: the number is already centralized in `brand.ts`. A small new helper
`src/config/whatsapp.ts` will derive the `https://wa.me/<digits>` URL from `brand.whatsappNumber`
and add optional encoded message text. No duplicate number.

## 7. Proposed implementation

Files to create:

1. `src/config/whatsapp.ts` — `whatsappBaseUrl` and `buildWhatsAppUrl(message?)`, derived from
   `brand.whatsappNumber`.
2. `src/components/common/public/publicNavigation.ts` — nav item data built from `routePaths`
   (navbar/menu full list; footer quick-link subset). Prevents three components from drifting.
3. `src/components/common/public/PublicNavbar.tsx` — sticky semantic `<header>`/`<nav>`, typographic
   wordmark, `NavLink` desktop items with active state, `LanguageSwitcher`, login link, WhatsApp CTA,
   mobile trigger.
4. `src/components/common/public/PublicMobileMenu.tsx` — `Dialog`-based mobile menu with all public
   links, language switcher, login and WhatsApp CTA; closes on navigation.
5. `src/components/common/public/PublicFooter.tsx` — four-column footer (brand, quick links,
   coaching services, contact) plus copyright bar.

Files to modify:

1. `src/layouts/public/PublicLayout.tsx` — mount `PublicNavbar` and `PublicFooter` around `Outlet`;
   remove the standalone absolutely-positioned `LanguageSwitcher`.
2. `src/i18n/namespaces.ts` — register the `public` namespace.
3. `src/i18n/locales/en.ts` and `src/i18n/locales/ar.ts` — add `public` namespace strings in both
   languages.
4. `docs/reports/TASK_06A_IMPLEMENTATION_REPORT.md` — final report (after verification).

Explicitly not changed: route config, design tokens, i18next instance, `LanguageSwitcher`, UI
primitives, coach/client layouts, dev showcase, package dependencies.

Responsive strategy: full desktop link row appears at `xl` (1280px+) so eight translated labels plus
language/login/CTA never overlap (notably in Arabic/Cairo). Below `xl`, links move into the
`Dialog` menu; language/login/CTA remain visible from `md` (768px+) and live inside the menu at
360/390px. Sticky (not fixed) positioning keeps content in flow, so `Outlet` content is never hidden
and no scroll listener is needed.

Accessibility strategy: semantic `header`/`nav`/`footer`, `NavLink` supplies `aria-current="page"`,
labelled menu trigger with `aria-expanded`/`aria-controls`, skip link to existing `#main-content`,
`Dialog` supplies focus trap/restore/Escape/scroll lock, external links use
`target="_blank" rel="noopener noreferrer"` plus an accessible external-link indication, logical
properties (`ms-*`, `me-*`, `text-start`, `ps-*`, `pe-*`) and `rtl:` icon mirroring.

## 8. Verification plan

- `npm run typecheck`, `npm run lint`, `npm run build`.
- Browser QA via headless Chrome/CDP at 360, 390, 768, 1024 and 1440px in EN and AR:
  navbar/footer links, active state, menu open/close/Escape, language persistence after reload,
  WhatsApp URL, runtime errors, horizontal overflow (`scrollWidth <= clientWidth`), production
  build smoke test.
