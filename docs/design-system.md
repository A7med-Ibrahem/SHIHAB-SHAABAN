# Design System — SHIHAB SHAABAN

Premium Dark Performance. The system is dark-first, gender-inclusive, and deliberately restrained:
red is an accent, not a background. All token values live in `src/config/brand.ts`. Nothing in this
document is a proposal — the values below are what the code publishes.

## How tokens reach CSS

```
src/config/brand.ts  →  applyBrandToDocument()  →  --brand-* CSS variables
                     →  src/styles/index.css @theme inline  →  Tailwind utilities
```

`applyBrandToDocument(brand)` runs in `src/main.tsx` before React renders. It writes every token
to `document.documentElement` as a CSS custom property, sets the document title, and updates the
`theme-color` / `description` meta tags. React consumers read the same object via `useBrand()`.

There is no `tailwind.config.js`. Tailwind CSS 4 is configured in CSS with `@theme inline`, so
utilities reference runtime variables directly and no color value is repeated in CSS.

## 1. Brand identity

| Token | Value |
| --- | --- |
| Name | `SHIHAB SHAABAN` |
| Descriptor | `PERSONAL TRAINING & FITNESS COACHING` |
| WhatsApp | `+201024820805` |
| English font | Montserrat |
| Arabic font | Cairo |

Read these from `useBrand()` / `src/config/brand.ts`. Never hardcode them, especially the
WhatsApp number. Font loading is handled by `index.html`; this system only defines the stacks.

## 2. Core colors (unchanged)

| Role | Hex | Tailwind |
| --- | --- | --- |
| Deep Black | `#101010` | `bg-brand-background` |
| Charcoal | `#2A2A2A` | `bg-brand-surface` |
| Performance Red | `#D62828` | `bg-brand-primary` |
| Off White | `#F5F5F5` | `text-brand-text` |

## 3. Extended palette

| Group | Tokens | Values |
| --- | --- | --- |
| Background | `--brand-background`, `-secondary`, `-elevated` | `#101010`, `#151515`, `#1B1B1B` |
| Surface | `--brand-surface`, `-elevated`, `-muted` | `#2A2A2A`, `#323232`, `#222222` |
| Red | `--brand-primary`, `-hover`, `-active`, `-subtle` | `#D62828`, `#B91F26`, `#981B22`, `rgba(214, 40, 40, 0.12)` |
| Text | `--brand-text`, `-secondary`, `-muted`, `-inverse` | `#F5F5F5`, `#B3B3B3`, `#858585`, `#101010` |
| Border | `--brand-border`, `-subtle`, `-strong` | `#343434`, `#292929`, `#484848` |

Utility examples: `bg-brand-background-elevated`, `bg-brand-surface-muted`,
`hover:bg-brand-primary-hover`, `text-brand-muted`, `border-brand-border-strong`.

## 4. Semantic colors

Each status has `default`, `background` (subtle), `border`, and `text`.

| Status | Default | Subtle background | Border | Text |
| --- | --- | --- | --- | --- |
| Success | `#34D399` | `rgba(52, 211, 153, 0.12)` | `rgba(52, 211, 153, 0.35)` | `#6EE7B7` |
| Warning | `#FBBF24` | `rgba(251, 191, 36, 0.12)` | `rgba(251, 191, 36, 0.35)` | `#FCD34D` |
| Error | `#F87171` | `rgba(248, 113, 113, 0.12)` | `rgba(248, 113, 113, 0.35)` | `#FCA5A5` |
| Info | `#60A5FA` | `rgba(96, 165, 250, 0.12)` | `rgba(96, 165, 250, 0.35)` | `#93C5FD` |

```tsx
// Status is conveyed by text/icon as well as color.
<span className="inline-flex items-center gap-2 rounded-full border border-success-border bg-success-background px-3 py-1 text-success-text">
  <CheckIcon aria-hidden="true" className="size-4 text-success" />
  Active
</span>
```

Semantic error (`#F87171`) is intentionally lighter than Performance Red (`#D62828`) so form
validation never reads as a brand action.

## 5. Typography

Families are defined once in `src/config/brand.ts`: Montserrat with a system fallback stack for
English, Cairo with a fallback stack for Arabic. `applyDocumentLanguage()` publishes the active
stack as `--brand-font-active`; `font-sans` and the body both read that variable, so `font-sans`
resolves to Cairo in Arabic and Montserrat in English. `font-arabic` always resolves to the Cairo
stack. Prefer `font-sans` for UI text; use `font-arabic` only when Arabic typography is required
regardless of the active language.

`text-*` utilities set size, weight, line height, and letter spacing together.

| Utility | Size | Weight | Line height | Tracking |
| --- | --- | --- | --- | --- |
| `text-display` | 3.5rem | 800 | 1.05 | -0.04em |
| `text-h1` | 2.75rem | 800 | 1.1 | -0.03em |
| `text-h2` | 2.25rem | 700 | 1.15 | -0.025em |
| `text-h3` | 1.75rem | 700 | 1.2 | -0.02em |
| `text-h4` | 1.375rem | 600 | 1.3 | -0.015em |
| `text-body-large` | 1.125rem | 500 | 1.6 | 0em |
| `text-body` | 1rem | 400 | 1.6 | 0em |
| `text-body-small` | 0.875rem | 400 | 1.5 | 0em |
| `text-caption` | 0.75rem | 500 | 1.4 | 0.01em |
| `text-label` | 0.8125rem | 600 | 1.4 | 0.02em |
| `text-overline` | 0.6875rem | 700 | 1.4 | 0.14em |

Pair with color utilities, e.g. `<h2 className="text-h2 text-brand-text">` or
`<p className="text-body-small text-brand-text-secondary">`. `text-overline` is a size token;
add `uppercase` when that treatment is wanted.

## 6. Spacing

The Tailwind base step is `--brand-space-1` (`4px`), so the default numeric scale is the approved
progression: `p-1` 4px, `p-2` 8px, `p-3` 12px, `p-4` 16px, `p-5` 20px, `p-6` 24px, `p-8` 32px,
`p-10` 40px, `p-12` 48px, `p-16` 64px, `p-20` 80px. The same steps apply to `m-*`, `gap-*`,
`px-*`, etc. Raw values are available as `--brand-space-<step>` when a CSS rule needs them.
Use a token instead of arbitrary pixel values.

## 7. Radius

| Utility | Value | Use |
| --- | --- | --- |
| `rounded-sm` | 4px | Badges, tiny controls |
| `rounded-md` | 8px | Inputs, buttons |
| `rounded-lg` | 12px | Small panels |
| `rounded-xl` | 16px | Large panels |
| `rounded-card` | 14px | Cards |
| `rounded-modal` | 20px | Dialogs |
| `rounded-full` | 9999px | Pills, avatars |

## 8. Shadows and elevation

| Utility | Value |
| --- | --- |
| `shadow-subtle` | `0 1px 2px rgb(0 0 0 / 0.28)` |
| `shadow-card` | `0 8px 24px rgb(0 0 0 / 0.28)` |
| `shadow-dropdown` | `0 12px 32px rgb(0 0 0 / 0.36)` |
| `shadow-modal` | `0 24px 64px rgb(0 0 0 / 0.48)` |
| `shadow-focus` | `0 0 0 2px var(--brand-background), 0 0 0 4px var(--brand-primary)` |

Shadows use neutral black, never a red glow. A global `:focus-visible` rule applies a 2px
Performance Red outline with a 2px offset; `shadow-focus` is available for components that need
a box-shadow ring instead. Disabled elements use `:disabled` / `[aria-disabled='true']` with
`opacity: 0.6` and `cursor: not-allowed`.

## 9. Rules for using brand colors

- Use surface tiers for hierarchy: background `#101010` → elevated `#1B1B1B` → surface `#2A2A2A`.
- Red is reserved for primary actions, active/selected states, and key indicators. Most UI
  should be neutral. Do not fill large areas with red.
- Text contrast: `#F5F5F5` ≈ 17:1, `#B3B3B3` ≈ 9:1, `#858585` ≈ 5:1 against `#101010`.
  Off-white on Performance Red is ≈ 4.6:1 (AA); use off-white, not `--brand-text-inverse`, on red.
- Never communicate status by color alone — add a label, icon, or text.
- Keep focus rings visible on dark surfaces; do not remove the global `:focus-visible` outline.
- Add new tokens in `src/config/brand.ts`, map them in `src/styles/index.css`, then update this
  document. Do not introduce a second token file or hardcode values in components.
