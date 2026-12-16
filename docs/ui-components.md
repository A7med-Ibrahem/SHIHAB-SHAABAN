# UI Components — SHIHAB SHAABAN

Reusable, typed primitives shared by the public site, coach dashboard, and client portal. The library is feature-independent: it contains no business data, no authentication, and no API calls.

All styling comes from the existing token pipeline (`src/config/brand.ts` → CSS variables → `src/styles/index.css` → Tailwind utilities). There is no second design system, no light theme, and no component-level color literals.

## 1. Importing

Prefer the organized barrel for application code:

```tsx
import {
  Button,
  Card,
  CardContent,
  Dialog,
  Input,
  useToast,
} from '@/components/ui'
```

Direct module imports are also valid when you want a narrower dependency, e.g.

```tsx
import { Button } from '@/components/ui/button/Button'
```

## 2. Component inventory

| Area | Components |
| --- | --- |
| Actions | `Button` |
| Forms | `Input`, `Textarea`, `Select`, `Checkbox`, `Switch` |
| Display | `Badge`, `Card` / `CardHeader` / `CardContent` / `CardFooter`, `Avatar` |
| Navigation | `Tabs`, `Dropdown` (compound) |
| Overlays | `Dialog`, `Tooltip` |
| Feedback | `Spinner`, `Skeleton`, `EmptyState`, `ToastProvider` + `useToast()` |

### Button

Variants: `primary` (default), `secondary`, `outline`, `ghost`, `danger`.
Sizes: `sm`, `md` (default), `lg`.

Important props: `variant`, `size`, `loading`, `disabled`, `fullWidth`, `leadingIcon`, `trailingIcon`, plus all native button attributes. `type` defaults to `button` to prevent accidental form submission. Loading disables the button, adds `aria-busy`, and shows a token-colored spinner with translated loading text.

```tsx
<Button variant="primary" size="md" leadingIcon={<Save />} loading={saving}>
  {t('common:save')}
</Button>
```

### Input / Textarea / Select

Shared props: `label`, `helperText`, `error`, `required`, native input/textarea/select attributes. Labels are associated with generated IDs; errors set `aria-invalid` and are linked with `aria-describedby`.

Additional props:

- `Input`: `leadingAccessory`, `trailingAccessory` (decorative; hidden from assistive tech).
- `Textarea`: `resize` = `none` | `vertical` (default) | `both`; `rows`.
- `Select`: `options: readonly { value, label, disabled? }[]`, `placeholder` (defaults to the translated `common:selectOption`). Native `<select>` is used deliberately.

```tsx
<Input
  label={t('ui:fields.fullName')}
  helperText={t('ui:fields.helper')}
  leadingAccessory={<Mail className="size-4" />}
/>

<Select label={t('ui:fields.plan')} options={planOptions} />
```

### Checkbox / Switch

Both use native checkbox inputs with associated labels and optional descriptions. `Checkbox` adds an `indeterminate` prop implemented through the DOM property. `Switch` uses `role="switch"` and reflects a controlled `checked` value through `aria-checked`.

```tsx
<Checkbox label={t('ui:fields.remember')} description={t('ui:fields.helper')} />
<Switch label={t('ui:fields.notifications')} checked={enabled} onChange={handleChange} />
```

### Badge

Variants: `neutral` (default), `success`, `warning`, `error`, `info`, `brand`. Status labels remain caller-supplied so the primitive never contains business logic. Semantic error uses the distinct `error-*` tokens, not brand red.

```tsx
<Badge variant="success">{t('ui:badges.success')}</Badge>
```

### Card

Composable parts: `Card`, `CardHeader`, `CardContent`, `CardFooter`. Each accepts standard `div` attributes and an optional `className`. Cards use `rounded-card`, `border-brand-border`, `bg-brand-surface`, and `shadow-card`. There is no interactive-card variant in this task.

### Avatar

Props: `src?`, `alt`, `name?`, `size` (`sm` | `md` | `lg`), `className`. A broken or missing image falls back to up to two initials derived from `name`. No real coach/client photos are bundled. Decorative avatars can pass `alt=""`.

### Tabs

Props: `items` (`value`, translated `label`, `content`, optional `disabled`), `label` (accessible name), optional controlled `value` / `defaultValue` / `onValueChange`. Arrow keys are direction-aware; Home/End move to the first/last enabled tab; roving tabindex keeps one tab in the Tab sequence.

```tsx
<Tabs label={t('ui:tabs.label')} items={tabItems} />
```

### Dialog

Props: `open`, `onClose`, `title`, optional `description`, `children`, `footer`, `size` (`sm` | `md` | `lg`), `closeOnBackdrop` (default `true`).

```tsx
<Dialog
  open={open}
  onClose={() => setOpen(false)}
  title={t('ui:dialog.title')}
  description={t('ui:dialog.description')}
  footer={<Button onClick={handleConfirm}>{t('common:confirm')}</Button>}
>
  {t('ui:dialog.content')}
</Dialog>
```

Behavior: portalled to `document.body`, `role="dialog"` + `aria-modal`, labelled/described by generated IDs, Escape closes, backdrop optionally closes, focus is trapped inside, background root is made `inert`, body scroll is locked, and focus returns to the trigger on close.

### Dropdown

Compound API:

```tsx
<Dropdown>
  <DropdownTrigger variant="outline">{t('ui:dropdown.trigger')}</DropdownTrigger>
  <DropdownMenu align="end">
    <DropdownItem icon={<Pencil />} onSelect={handleEdit}>
      {t('ui:dropdown.edit')}
    </DropdownItem>
    <DropdownSeparator />
    <DropdownItem disabled>{t('ui:dropdown.unavailable')}</DropdownItem>
  </DropdownMenu>
</Dropdown>
```

`DropdownTrigger` renders a `Button` with `aria-haspopup="menu"` and `aria-expanded`. `DropdownMenu` uses `role="menu"`; items are `role="menuitem"` buttons with roving focus. Arrow Down/Up, Home/End, Escape, outside click, disabled-item skipping, and logical `start`/`end` alignment are supported.

### Tooltip

```tsx
<Tooltip content={t('ui:tooltip.content')}>
  <Button variant="ghost">{t('ui:tooltip.trigger')}</Button>
</Tooltip>
```

The single focusable child receives `aria-describedby`. Tooltips appear on hover and keyboard focus and use `role="tooltip"`. They are supplementary — information required to operate a control must remain visible.

### Spinner / Skeleton / EmptyState

- `Spinner`: `size` (`sm` | `md` | `lg`), `label`, `decorative`. Standalone spinners expose `role="status"` and translated loading text; button spinners are decorative.
- `Skeleton`: `shape` (`text` | `rectangle` | `circle`) plus `className`. Decorative and `aria-hidden`.
- `EmptyState`: `title`, optional `description`, `icon`, `action`, `className`.

Both animations use `motion-reduce:animate-none`.

### Toast

`ToastProvider` is already mounted in `src/app/providers/AppProviders.tsx` (inside the existing `BrowserRouter`). Use the hook from any descendant:

```tsx
const { notify, dismiss } = useToast()

const id = notify({
  variant: 'success',
  title: t('ui:toast.successTitle'),
  message: t('ui:toast.successMessage'),
  duration: 5000, // optional; 0 keeps it until dismissed
})

// dismiss(id) // optional manual dismissal
```

Variants: `success`, `error`, `warning`, `info`. Multiple toasts stack in a portalled, responsive viewport at the inline-end bottom corner. Non-error toasts use polite announcements; errors use `role="alert"` / assertive. Every toast has a translated dismiss button (`common:dismiss`).

## 3. Accessibility summary

- Native controls are used wherever possible; no clickable `div` substitutes for a button.
- Labels, descriptions, and errors are wired with `htmlFor`, `aria-describedby`, and `aria-invalid`.
- Focus rings come from the global `:focus-visible` rule and `shadow-focus`; outlines are never removed without replacement.
- Dialog and dropdown implement focus management, Escape handling, and roving focus.
- Icons are decorative (`aria-hidden`); meaning comes from text or accessible labels.
- Status is communicated by text/color pairs, never color alone.

## 4. RTL / LTR

The library reads direction from the existing document/i18next foundation — no new language system is introduced. Logical utilities are used for inline positioning (`start-*`, `end-*`, `ps-*`, `pe-*`, `text-start`), including dropdown alignment and toast placement. Tabs reverse arrow-key navigation in RTL. The switch thumb uses the existing Tailwind `rtl:` variant. Symmetric centering uses physical `left-1/2` because it is direction-neutral.

Switch the language with the existing `LanguageSwitcher` in the showcase to inspect Arabic RTL and English LTR.

## 5. Showcase (development only)

```bash
npm run dev
# open http://localhost:5173/dev/components
```

The dev route is defined in `src/routes/AppRoutes.tsx` behind `import.meta.env.DEV` with a lazy import of `src/dev/ComponentShowcase.tsx`. Vite replaces the flag with `false` in production and removes the branch. After `npm run build`, the `dist` output contains no `/dev/components` path and no separate showcase chunk.

The showcase is a QA surface, not a product page: no navbar/footer/sidebar, no dashboards, and no real business data. The avatar image is a neutral generated graphic.

## 6. Limitations

- No new dependencies were added; native `<select>` is used instead of a custom listbox.
- No validation engine, form library, or business status mapping is included.
- Nested dialogs are not supported; background inerting assumes a single active dialog.
- Tooltips are not suitable for essential instructions or long content.
- The toast system is UI-only and is not connected to backend notifications.
- No light theme, no component-level color literals, and no duplicate token definitions.
- Browser QA was not performed in the implementation environment; verify hover/focus/RTL/mobile behavior in a browser when available.
