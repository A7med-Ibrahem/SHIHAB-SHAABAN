# Design System

## Source of truth
- Primary token source: `src/config/brand.ts`
- Token publishing: `src/utils/applyBrand.ts` (`applyBrandToDocument`, runs before React render in `src/main.tsx`)
- Tailwind/CSS mapping: `src/styles/index.css` (`@theme inline`, no `tailwind.config.js`)
- Document language/font sync: `src/i18n/documentLanguage.ts` (`applyDocumentLanguage`)
- Existing detailed docs (preserved): `docs/design-system.md`, `docs/ui-components.md`, `docs/localization.md`

## Brand direction
- **Direction:** Premium Dark Performance.
- **Tone:** disciplined, premium, calm/confident, no generic gym-template clutter.
- **Color discipline:** red is an accent for primary actions/active indicators only; never flood large areas with red. No red glow shadows.
- **Content discipline:** no fake client photos/placeholders presented as real people.

## Core identity
| Token | Value | Source |
|---|---|---|
| Brand name | `SHIHAB SHAABAN` | `src/config/brand.ts` |
| Descriptor | `PERSONAL TRAINING & FITNESS COACHING` | `src/config/brand.ts` |
| WhatsApp | `+201024820805` | `src/config/brand.ts` (`brand.whatsappNumber`) |
| Default locale | `en` | `src/i18n/locale.ts` |
| Supported locales | `en`, `ar` | `src/i18n/locale.ts` |

## Colors
### Core (locked)
| Role | Hex | Tailwind/token |
|---|---|---|
| Deep Black / background | `#101010` | `bg-brand-background` / `--brand-background` |
| Charcoal / surface | `#2A2A2A` | `bg-brand-surface` / `--brand-surface` |
| Performance Red / primary | `#D62828` | `bg-brand-primary` / `--brand-primary` |
| Off White / text | `#F5F5F5` | `text-brand-text` / `--brand-text` |

### Extended palette (actual)
| Group | Values |
|---|---|
| Backgrounds | `#101010` (base), `#151515` (secondary), `#1B1B1B` (elevated) |
| Surfaces | `#2A2A2A` (base), `#323232` (elevated), `#222222` (muted) |
| Primary red states | `#D62828` default, `#B91F26` hover, `#981B22` active, `rgba(214,40,40,0.12)` subtle |
| Text | `#F5F5F5` primary, `#B3B3B3` secondary, `#858585` muted, `#101010` inverse |
| Borders | `#343434` default, `#292929` subtle, `#484848` strong |
| Semantic success | `#34D399` / subtle bg/border/text variants |
| Semantic warning | `#FBBF24` / subtle variants |
| Semantic error | `#F87171` / subtle variants (distinct from brand red) |
| Semantic info | `#60A5FA` / subtle variants |

## Typography
| Context | Font stack |
|---|---|
| English / active Latin | Montserrat, Segoe UI, Helvetica Neue, Arial, sans-serif |
| Arabic / active Arabic | Cairo, Tahoma, Arial, sans-serif |
| Active document font | `--brand-font-active` set by `applyDocumentLanguage()` (Cairo for AR, Montserrat for EN) |

Defined text tokens/utilities: `text-display`, `text-h1`..`text-h4`, `text-body-large`, `text-body`, `text-body-small`, `text-caption`, `text-label`, `text-overline` (see `docs/design-system.md` for exact scale).

## Spacing, radius, elevation
- **Spacing:** 4px base step (`--brand-space-1` = 4px) exposed through Tailwind spacing scale (`p-1` = 4px ... `p-20` = 80px).
- **Radii:** `rounded-sm` 4px, `rounded-md` 8px, `rounded-lg` 12px, `rounded-xl` 16px, `rounded-card` 14px, `rounded-modal` 20px, `rounded-full`.
- **Shadows:** `shadow-subtle`, `shadow-card`, `shadow-dropdown`, `shadow-modal`, `shadow-focus` (neutral black; no red glow).
- **Focus:** global `:focus-visible` 2px Performance Red outline + offset; `shadow-focus` available for component ring.

## Layout and responsive rules
- Mobile-first responsive layouts; public pages use max-width containers (`max-w-7xl` etc.) and section spacing.
- Public navbar is sticky and supports horizontal overflow/drag scrolling when nav items exceed width (mouse drag + native touch scroll; RTL-aware scroll-edge logic).
- Coach shell: sticky collapsible desktop sidebar + topbar + mobile dialog nav.
- Client shell: mobile-first topbar + desktop sidebar + fixed bottom nav + More dialog.
- Use logical alignment utilities (`start/end/ps/pe/ms/me`) for RTL/LTR safety.

## Components / UI primitives
Implemented reusable primitives in `src/components/ui` (barrel `src/components/ui/index.ts`): Button, Input, Textarea, Select, Checkbox, Switch, Badge, Card (+Header/Content/Footer), Avatar, Tabs, Dropdown, Dialog, Tooltip, Spinner, Skeleton, EmptyState, ToastProvider/useToast. See `docs/ui-components.md`.

## Imagery and media
- Real coach hero image present: `public/images/coach/shihab-hero.png` (used by home hero).
- Other image directories contain `.gitkeep` only; missing media must not be faked.
- `src/config/imageAssets.ts` registers media assets with `src: null` where real files are absent.
- `MediaFrame`/`BeforeAfterSlider` provide neutral fallback/artwork handling; galleries show empty states when no approved records exist.

## CSS/implementation caveat (observed)
- `src/pages/public/ContactPage.tsx` uses classes `bg-brand-bg` and `font-display`; `src/pages/public/LoginPage.tsx` uses `bg-brand-bg`. The tokenized stylesheet defines `bg-brand-background` and `text-display` but no `font-display` font token / `bg-brand-bg` alias was confirmed in `src/styles/index.css`. This was reported by frontend research as an unresolved class-name mismatch; **not changed in this documentation task**. Verify in browser/build before relying on those classes.

## Design consistency rules
- Use tokens/utilities; do not hardcode colors/fonts/spacing in components.
- Reuse existing primitives/layout patterns before creating new ones.
- Keep copy bilingual via i18n keys; no hardcoded user-facing strings in components.
- Preserve premium dark visual language and avoid inconsistent one-off styles.