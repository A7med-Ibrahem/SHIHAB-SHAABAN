# Task 06A — Public Website Layout & Navigation: Implementation Report

Status: **COMPLETE**
Date: 2026-11-24
Scope: Public shell only — navbar, responsive mobile navigation, footer, WhatsApp integration, language switching, and navigation between existing public routes.

## 1. Implementation summary

The minimal public layout was replaced with a real reusable shell:

- A sticky semantic header with a typographic `SHIHAB SHAABAN` wordmark, eight route-derived navigation links, the existing `LanguageSwitcher`, a login link, and a red primary WhatsApp CTA.
- A `Dialog`-based responsive mobile menu containing all public links, language switching, login, and the WhatsApp CTA.
- A four-column public footer with brand information, quick links, coaching-service labels, WhatsApp contact, social placeholders, and a dynamic copyright bar.
- A centralized WhatsApp URL helper derived from the already-existing `brand.whatsappNumber`.
- A new `public` i18n namespace registered in the single existing i18next instance, with complete English and Arabic copy.

No page content, coach/client UI, auth, backend, routing architecture, design tokens, or dependencies were changed.

## 2. Pre-implementation audit findings

The mandatory audit was completed before any source edit and is recorded in
`docs/reports/TASK_06A_PRE_IMPLEMENTATION_AUDIT.md`. Key findings:

- `PublicLayout.tsx` was a placeholder with only a fixed-position `LanguageSwitcher` and `main#main-content`; it had no header or footer.
- `routePaths.ts` already centralized all eight public paths plus `/login`; `publicRoutes.tsx` and `AppRoutes.tsx` required no changes.
- `Dialog` from Task 05 already provides focus trap, focus restore, Escape handling, scroll lock, backdrop close, and translated close controls.
- `Button` renders native `<button>` only, so styled `<a>`/`NavLink` elements were used for navigation and external links.
- The single i18next instance and `LanguageSwitcher` already handle `lang` / `dir`, font switching, and locale persistence.
- `brand.whatsappNumber` already contained `+201024820805`; no `wa.me` helper existed.
- Design tokens flow from `brand.ts` through CSS variables and `src/styles/index.css`; no token changes were needed.

## 3. Files created

| File | Purpose |
| --- | --- |
| `src/config/whatsapp.ts` | Derives `https://wa.me/<digits>` from `brand.whatsappNumber`; builds encoded translated-message URLs. |
| `src/components/common/public/publicNavigation.ts` | Single route-derived source for navbar/menu links and the footer quick-link subset. |
| `src/components/common/public/PublicNavbar.tsx` | Sticky public header, wordmark, desktop nav, language/login/CTA, mobile trigger, skip link. |
| `src/components/common/public/PublicMobileMenu.tsx` | `Dialog`-based mobile navigation with all links and shell controls. |
| `src/components/common/public/PublicFooter.tsx` | Brand, quick links, coaching services, contact, social placeholders, copyright bar. |
| `src/components/common/public/WhatsAppLink.tsx` | Shared accessible external WhatsApp link with CTA/text variants. |
| `docs/reports/TASK_06A_PRE_IMPLEMENTATION_AUDIT.md` | Mandatory pre-implementation audit. |
| `docs/reports/TASK_06A_IMPLEMENTATION_REPORT.md` | This report. |

## 4. Files modified

| File | Change |
| --- | --- |
| `src/layouts/public/PublicLayout.tsx` | Mounted `PublicNavbar` → `main#main-content` `Outlet` → `PublicFooter`; removed the standalone absolutely-positioned `LanguageSwitcher`. |
| `src/i18n/namespaces.ts` | Registered the `public` namespace. |
| `src/i18n/locales/en.ts` | Added all `public` namespace English strings. |
| `src/i18n/locales/ar.ts` | Added all `public` namespace Arabic strings. |

Explicitly unchanged: route config, design tokens, i18next instance, `LanguageSwitcher`, UI primitives, coach/client layouts, dev showcase, `package.json`.

## 5. Component structure

```
PublicLayout
├── PublicNavbar
│   ├── skip link → #main-content
│   ├── header (sticky)
│   │   ├── wordmark Link → /
│   │   ├── desktop nav (xl+) ← publicNavItems
│   │   ├── LanguageSwitcher (md+)
│   │   ├── login Link (md+)
│   │   ├── WhatsAppLink CTA (md+)
│   │   └── mobile trigger (< xl)
│   └── PublicMobileMenu (Dialog)
│       ├── nav ← publicNavItems
│       ├── LanguageSwitcher
│       ├── login Link
│       └── WhatsAppLink CTA
├── main#main-content → <Outlet />
└── PublicFooter
    ├── brand section
    ├── quick-links nav ← footerQuickLinks
    ├── coaching-service labels
    ├── WhatsAppLink + social placeholders
    └── copyright bar
```

A `public/` subfolder was used under `src/components/common/` because these components are public-shell-specific while the existing UI primitives remain feature-independent.

## 6. Navbar behavior

- Sticky (not fixed), so content remains in normal flow and is never hidden behind the header; no scroll listeners were added.
- Full horizontal link row appears at `xl` (1280px+) to safely fit eight translated labels in both English and Arabic/Cairo; below `xl`, links live in the mobile menu.
- Language switcher, login, and WhatsApp CTA are visible from `md` (768px+) and move into the menu at 360/390px.
- `NavLink` supplies `aria-current="page"`; the active item uses a red bottom border and primary text color.
- Verified active state in both languages at `/services`: Arabic `الخدمات` and English `Services` each had `aria-current="page"` and computed bottom-border `rgb(214, 40, 40)`, while all other links had `null` and a transparent border.
- Hover/focus states use existing token utilities and the global `:focus-visible` treatment.

## 7. Mobile menu behavior

Verified at 390px via real CDP pointer and keyboard events:

- Trigger is visible below `xl`; dialog opens with all 8 public links, `LanguageSwitcher`, login link, and WhatsApp CTA.
- Opening sets `document.body.style.overflow = 'hidden'` and marks `#root` inert/aria-hidden; focus moves into the dialog (close button).
- `Escape` closes the dialog, clears `body.style.overflow`, removes `inert`, and restores focus to the trigger button (`aria-haspopup="dialog"`, label `فتح قائمة التنقل` in Arabic).
- Clicking a menu link closes the dialog and navigates: `services` link → `/services` with the Services placeholder rendered.
- Uses the existing `Dialog`, so no duplicate focus-trap, scroll-lock, or Escape implementation was written.

## 8. Footer implementation

- Four responsive sections: brand + descriptor + professional description, quick links (6), coaching-service labels (6), contact.
- Quick links are derived from the same `publicNavItems` source as the navbar.
- Social networks are text placeholders marked “Available soon” / «قريبًا»; no invented URLs.
- No certifications, experience numbers, statistics, or testimonials were added.
- Bottom bar shows `© <current year> SHIHAB SHAABAN. All rights reserved.` plus the brand descriptor.
- Browser QA counted 7 footer links (6 quick links + WhatsApp).

## 9. WhatsApp integration

- Number remains stored only in `brand.whatsappNumber` (`+201024820805`).
- `src/config/whatsapp.ts` strips non-digits and builds `https://wa.me/201024820805`, with optional `?text=` encoded messages.
- Verified English navbar CTA:
  `https://wa.me/201024820805?text=Hello%20Coach%2C%20I%20would%20like%20to%20apply%20for%20coaching.`
- Verified English footer contact:
  `https://wa.me/201024820805?text=Hello%20Coach%2C%20I%20have%20a%20question.`
- Verified Arabic variants use translated encoded messages, e.g.
  `https://wa.me/201024820805?text=مرحبًا كوتش، أود التقديم للانضمام إلى برنامج التدريب.`
- All WhatsApp links use `target="_blank" rel="noopener noreferrer"` and include an accessible label that names the action, the coach, and the new-tab behavior.

## 10. Translation additions

A dedicated `public` namespace was added to both locale files and registered in `src/i18n/namespaces.ts`. It includes:

- Skip link, menu title/description/open label, main/footer nav ARIA labels.
- Footer description, section headings, copyright text, social placeholder text, and new-tab notice.
- WhatsApp button labels and contextual messages for apply, packages, and contact.
- Six coaching-service labels.

Navigation labels and brand name/descriptor reuse the pre-existing `navigation` and `brand` namespaces. No visible shell text is hardcoded in English.

## 11. RTL/LTR support

- No new i18next instance, persistence system, or `LanguageSwitcher` was introduced.
- QA confirmed: English → `dir="ltr"`, `lang="en"`, Montserrat font stack; Arabic → `dir="rtl"`, `lang="ar"`, Cairo font stack.
- Arabic persisted after a full page reload and English was restored by clicking EN.
- Layout uses logical properties (`text-start`, `border-s-*`, `ps-*`/`pe-*` via Tailwind logical utilities) and does not hardcode left/right positioning.
- No horizontal overflow in Arabic at any tested viewport (see §13).

## 12. Accessibility

- Semantic `header`, `nav` (with accessible names), `main#main-content`, `footer`, and labelled footer sections.
- Skip link targets the existing main landmark.
- All controls are native links/buttons with visible focus styles.
- Menu trigger exposes `aria-haspopup="dialog"`, `aria-expanded`, and `aria-controls`.
- Active navigation uses `aria-current="page"` from `NavLink`.
- `Dialog` provides focus trap, focus restore, Escape close, backdrop close, and scroll lock.
- External links use safe attributes and explicit accessible labels.
- Red/neutral token contrast follows the existing design system; `motion-reduce` disables transitions.

## 13. Responsive testing

Headless Chrome was driven through the Chrome DevTools Protocol at **360×800, 390×844, 768×1024, 1024×768, and 1440×900** in both languages.

| Viewport | EN overflow | AR overflow | Menu trigger | Desktop link row |
| --- | --- | --- | --- | --- |
| 360px | No (`360 == 360`) | No (`360 == 360`) | Visible | Hidden |
| 390px | No (`390 == 390`) | No (`390 == 390`) | Visible | Hidden |
| 768px | No (`768 == 768`) | No (`768 == 768`) | Visible | Hidden |
| 1024px | No (`1024 == 1024`) | No (`1024 == 1024`) | Visible | Hidden |
| 1440px | No (`1440 == 1440`) | No (`1440 == 1440`) | Hidden | Visible (8 links) |

Header, footer, sticky positioning, and 7 footer links were present at every tested width. No clipped buttons, overlapping nav items, or footer stacking problems were detected in the automated DOM/geometry checks.

Note: verification was automated browser QA (DOM state, computed styles, geometry, and interactions), not a human visual design review.

## 14. Typecheck result

`npm run typecheck` → **PASSED** (`tsc -b`, no diagnostics).

## 15. ESLint result

`npm run lint` → **PASSED** (`eslint .`, no errors or warnings).

## 16. Production build result

`npm run build` → **PASSED**.

```
dist/index.html                   0.71 kB │ gzip:   0.38 kB
dist/assets/index-N9g-Nm2V.css   28.97 kB │ gzip:   5.83 kB
dist/assets/index-BQrLidPb.js   368.40 kB │ gzip: 115.41 kB
✓ built in 5.77s
```

A fresh `vite preview` smoke test at `http://127.0.0.1:4173` was also run: `/services` rendered header/footer, 8 nav links, 7 footer links, both correct WhatsApp URLs, active route content, and no overflow at 360px or 1440px. No runtime exceptions or console errors were recorded.

## 17. Browser QA results

Browser QA was executed against the dev server (`http://localhost:5173`) with headless Chrome over CDP. Results:

- All public placeholder routes remain reachable; navbar and footer navigation works (`/services`, `/pricing` verified directly).
- Sticky header confirmed (`position: sticky`) with content in flow.
- Mobile menu open/close, Escape, scroll lock, inert background, focus restoration, and navigation-close behavior all confirmed.
- Language switching and persistence after reload confirmed in both directions.
- Arabic RTL and English LTR confirmed, including font stacks.
- Active nav state confirmed in both languages.
- WhatsApp URLs, external link attributes, and translated messages confirmed.
- No runtime exceptions and no console errors other than a pre-existing, unrelated favicon 404 on the dev server; the production preview produced no console errors.
- One initial active-nav probe returned an empty list due to a QA script timing artifact after a viewport change; an isolated re-test at 1440px in both languages confirmed the correct active link and red accent. No source change was required.

## 18. Remaining issues

- No functional defects remain in Task 06A scope.
- Page bodies are still the pre-existing `RoutePlaceholder` components; real Home/About/Services/etc. content belongs to later tasks.
- `/login` still renders the pre-existing authentication placeholder; auth is out of scope.
- Social entries are intentionally labelled placeholders because no real URLs were provided.
- The dev-server favicon 404 is pre-existing and unrelated to this task.
- Full desktop navigation is intentionally deferred to `xl` so Arabic labels never collide; this was a documented responsive decision, not a defect.

## 19. Scope confirmation

This implementation is limited to Task 06A. It does **not** include Home or other marketing page content, coach dashboard/sidebar, client portal navigation, authentication, backend, database, APIs, payments, registration, Task 06B, or Task 06C. React Router architecture, existing route definitions, design tokens, the single i18next instance, and the production exclusion of the dev showcase were all preserved.
