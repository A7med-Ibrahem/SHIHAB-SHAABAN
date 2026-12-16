# Task 05 — Pre-Implementation Audit

Scope: reusable UI component foundation for SHIHAB SHAABAN. This audit was completed before any Task 05 implementation. Tasks 01–04 are treated as fixed foundations.

## 1. Files inspected

### Configuration and foundations

- `package.json`
- `tsconfig.app.json`, `tsconfig.json`, `tsconfig.node.json`
- `vite.config.ts`, `src/vite-env.d.ts`, `index.html`
- `eslint.config.js`
- `src/styles/index.css`
- `src/config/brand.ts`, `src/types/brand.ts`
- `src/utils/applyBrand.ts`, `src/utils/color.ts`, `src/utils/formatting.ts`
- `docs/design-system.md`, `docs/localization.md`, `README.md`

### Internationalization and providers

- `src/i18n/index.ts`, `src/i18n/locale.ts`, `src/i18n/documentLanguage.ts`, `src/i18n/namespaces.ts`
- `src/i18n/locales/en.ts`, `src/i18n/locales/ar.ts`
- `src/types/i18n.ts`
- `src/app/App.tsx`, `src/app/providers/AppProviders.tsx`, `BrandProvider.tsx`, `BrandContext.ts`
- `src/hooks/useBrand.ts`, `useDocumentLanguage.ts`, `useFormatting.ts`

### Components, routes, and layouts

- `src/components/ui/` (contains only `.gitkeep`)
- `src/components/common/LanguageSwitcher.tsx`
- `src/components/common/RoutePlaceholder.tsx`
- `src/components/common/RouteErrorPage.tsx`
- `src/pages/public/LoginPage.tsx`, `src/pages/public/NotFoundPage.tsx`
- `src/routes/AppRoutes.tsx`, `routePaths.ts`, `publicRoutes.tsx`, `coachRoutes.tsx`, `clientRoutes.tsx`, `placeholderRoute.tsx`
- `src/routes/guards/ProtectedRoute.tsx`, `GuestRoute.tsx`
- `src/layouts/public/PublicLayout.tsx`, `src/layouts/coach/CoachLayout.tsx`, `src/layouts/client/ClientLayout.tsx`
- `src/features/auth/AuthContext.ts`, `types.ts`, `useAuth.ts`

## 2. Existing component inventory

| Component | Location | Reusable? | Finding |
| --- | --- | --- | --- |
| `LanguageSwitcher` | `src/components/common/LanguageSwitcher.tsx` | Yes, app-level | RTL-aware native buttons, uses the single i18next instance and `setAppLocale()`. Must remain unchanged and can be reused by the dev showcase. |
| `RoutePlaceholder` | `src/components/common/RoutePlaceholder.tsx` | Yes, app-level | Accepts translation keys via `titleKey`/`descriptionKey`; neutral typography. Keep as a route-scaffolding component, not a UI primitive. |
| `RouteErrorPage` | `src/components/common/RouteErrorPage.tsx` | Partially | Route-specific error screen tied to `useRouteError()`. Reuse its pattern, do not turn it into a generic UI component. |
| `LoginPage` / `NotFoundPage` | `src/pages/public/` | No | Route pages, intentionally structural. Not UI primitives. |
| Three layouts | `src/layouts/**` | Yes, shells | Minimal `<Outlet />` shells with responsive containers and language switcher. Must not be modified for this task. |
| `src/components/ui` | Empty except `.gitkeep` | N/A | No primitives exist. All requested Task 05 components are genuine gaps. |

Conclusion: no duplicate components to merge, and no existing primitive to replace. `common/` stays reserved for app-specific shared components; new primitives belong in `components/ui/`.

## 3. Existing reusable utilities and conventions

- **Token pipeline (must be preserved):** `src/config/brand.ts` → `applyBrandToDocument()` → `--brand-*` CSS variables → `src/styles/index.css` `@theme inline` → Tailwind utilities. No `tailwind.config.js`.
- **Available Tailwind token utilities:** `bg-brand-background`, `bg-brand-background-secondary`, `bg-brand-background-elevated`, `bg-brand-surface`, `bg-brand-surface-elevated`, `bg-brand-surface-muted`, `bg-brand-primary{,-hover,-active,-subtle}`, `text-brand-text{,-secondary,-muted,-inverse}`, `border-brand-border{,-subtle,-strong}`, semantic `success`/`warning`/`error`/`info` with `-background`, `-border`, `-text` variants, `font-sans`, typography scale (`text-label`, `text-body-small`, `text-h4`, …), `radius-*` utilities including `rounded-card`/`rounded-modal`/`rounded-full`, `shadow-subtle`/`card`/`dropdown`/`modal`/`focus`, and spacing steps `1–20`.
- **Base styles:** global dark `color-scheme`, `box-sizing`, body background/text/font/`text-align: start`, global `:focus-visible` outline, disabled opacity/cursor, selection color.
- **Logical-direction utilities already proven in code:** `text-start`, `end-4`. Tailwind 4 also provides `start-*`/`end-*`, `ps-*`/`pe-*`, `ms-*`/`me-*`; these are preferred over physical left/right.
- **Hooks:** `useBrand()`, `useDocumentLanguage()`, `useFormatting()`; existing i18next instance accessed through `useTranslation()` / `I18nextProvider`.
- **Routing:** one `BrowserRouter` in `AppProviders`; nested public/login/coach/client groups; centralized `routePaths`; root `errorElement`.
- **Naming/style:** functional components with named exports, `readonly` props, `interface` for props, `@/` alias, explicit `import type`, no `any`, strict TypeScript with `noUnusedLocals`/`noUnusedParameters`.

## 4. Existing relevant dependencies

| Dependency | Version | Relevance to Task 05 |
| --- | --- | --- |
| `react`, `react-dom` | 19.3.1 | Components, refs, `createPortal` for dialog/toast layering. |
| `react-i18next`, `i18next` | 18.0.3 / 27.2.4 | All component-required visible text; no second instance. |
| `lucide-react` | 1.77.0 | Icons for button showcase, close controls, chevrons, status/empty states. Does not supply behavior. |
| `react-router-dom` | 7.18.6 | Existing route architecture and the additive dev-only showcase route. |
| Tailwind CSS 4 + `@tailwindcss/vite` | 4.3.5 | All styling through existing tokens/utilities; `animate-spin`, `animate-pulse`, `motion-reduce:animate-none`. |
| `@dnd-kit/*`, `recharts` | installed | Not relevant to primitives; must not be pulled into UI exports. |
| ESLint/TypeScript/Vite | installed | Verification commands already available. |

**Not installed:** Radix UI, Headless UI, Floating UI, `clsx`, `tailwind-merge`, class-variance-authority, React Hook Form, testing library, or any browser automation package.

## 5. Identified gaps

1. All 17 requested primitives are missing: Button, Input, Textarea, Select, Checkbox, Switch, Badge, Card, Avatar, Spinner, Skeleton, EmptyState, Tabs, Dialog, Dropdown, Tooltip, Toast.
2. No shared class-name helper exists; a tiny local `cx` helper is needed to avoid string-concatenation duplication. It must not become a styling abstraction that bypasses tokens.
3. No translations exist yet for `Select an option`, `Dismiss`, or focused component/showcase labels. Existing `common.close` and `common.loading` can be reused.
4. No focus-trap, outside-click, roving-tabindex, or portal pattern exists in the codebase; these must be implemented carefully without new dependencies.
5. No dev-only overlay/route pattern exists. It must be added in a way that Vite removes from production output.
6. Browser automation is unavailable in this environment; visual/interaction QA cannot be executed here.

## 6. Proposed component structure

Keep `src/components/common/` untouched. Add a feature-independent primitive library with one folder per component and a small, organized public export file:

```
src/components/ui/
├── avatar/Avatar.tsx
├── badge/Badge.tsx
├── button/Button.tsx
├── card/Card.tsx
├── checkbox/Checkbox.tsx
├── dialog/Dialog.tsx
├── dropdown/Dropdown.tsx
├── empty-state/EmptyState.tsx
├── input/Input.tsx
├── select/Select.tsx
├── skeleton/Skeleton.tsx
├── spinner/Spinner.tsx
├── switch/Switch.tsx
├── tabs/Tabs.tsx
├── textarea/Textarea.tsx
├── toast/Toast.tsx
├── tooltip/Tooltip.tsx
├── shared/cx.ts
└── index.ts
```

`src/dev/ComponentShowcase.tsx` will host the isolated dev preview. It is deliberately outside `src/components/ui/` so production imports cannot accidentally pull it into feature code.

## 7. Implementation plan and decisions

### Styling

- Use existing Tailwind token utilities exclusively for color, radius, shadow, typography, and spacing. No HEX values, no new CSS variables, no new theme block, no light theme.
- Red (`brand-primary`) is reserved for primary actions/active states. Neutral surfaces carry most UI; semantic colors use `success-*`, `warning-*`, `error-*`, `info-*` tokens so validation error remains distinct from brand red.
- Use small static variant maps (`Record<Variant, string>`) inside each component rather than a class-merging dependency.
- Native controls (`button`, `input`, `textarea`, `select`, `input type="checkbox"`, `input role="switch"`) preserve browser semantics. No clickable decorative divs.
- Direction handling: `text-start`, `end-*`, `start-*`, `ps-*`/`pe-*`, `ms-*`/`me-*`; symmetric centering uses `left-1/2 -translate-x-1/2` where direction does not change the geometry.
- Reduced motion: `motion-reduce:animate-none` / `motion-reduce:transition-none` on spinner, skeleton, and transitions.

### Component API decisions

- **Button:** `variant` (primary/secondary/outline/ghost/danger), `size` (sm/md/lg), `loading`, `fullWidth`, `leadingIcon`, `trailingIcon`; defaults `type="button"`; loading disables interaction and shows translated `common.loading` spinner label.
- **Input / Textarea / Select:** native props via `InputHTMLAttributes` / `TextareaHTMLAttributes` / `SelectHTMLAttributes` minus conflicting `size`; shared label/helper/error wiring through `useId`, `aria-invalid`, `aria-describedby`, `required`; `select` stays native with a translated placeholder option and `options` array.
- **Checkbox / Switch:** native inputs with labels and optional descriptions; `role="switch"` + `aria-checked` for Switch; indeterminate supported via a ref effect for Checkbox.
- **Badge:** semantic `variant` including `brand`; no business-status logic.
- **Card:** composable `Card`, `CardHeader`, `CardContent`, `CardFooter`; no interactive-card variant initially (documented as a deliberate limitation).
- **Avatar:** image with `onError` fallback to initials; `alt` required for meaningful images, decorative avatars can pass empty alt; size variants.
- **Tabs:** `items` with translated labels and content, controlled or uncontrolled value; roving tabindex, Home/End, direction-aware Arrow keys.
- **Dialog:** portal, `role="dialog"`, `aria-modal`, labelled/described by generated IDs, Escape, backdrop click, focus trap, focus restore, background `inert`, body scroll lock, close button using `common.close`.
- **Dropdown:** compound `Dropdown`, `DropdownTrigger`, `DropdownMenu`, `DropdownItem`, `DropdownSeparator`; `role="menu"`/`menuitem`, roving focus, Arrow/Home/End/Escape, outside click, logical alignment.
- **Tooltip:** wrapper clones the focusable child with `aria-describedby`; hover + focus/blur, `role="tooltip"`, compact single-line/multi-line content. Information required to understand a control must remain visible (documented).
- **Toast:** lightweight `ToastProvider` + `useToast()` context + viewport portal; variants success/error/warning/info, optional title, duration, dismiss, multiple toasts, `role="status"`/`aria-live="polite"` with `assertive` for error, timers cleaned up on dismiss/unmount.
- **Showcase:** dev-only route `/dev/components` added additively inside the existing `<Routes>` tree; rendered only when `import.meta.env.DEV` is true, with a lazily imported showcase module so production output cannot include it.

### Translation decisions

Add only focused keys:

- `common.selectOption`, `common.dismiss` (component default visible text).
- New `ui` namespace for component-library/showcase strings: section headings, control labels, sample badge/status labels, tab labels, toast examples, spinner/skeleton/empty-state copy, and a short showcase subtitle. All keys added to both `en.ts` and `ar.ts`; `namespaces.ts` updated to register `ui`. No business translations and no language branching.

## 8. Implementation concerns and mitigations

| Concern | Mitigation |
| --- | --- |
| Accidental production exposure of showcase | `import.meta.env.DEV` branch + lazy dynamic import; verify with a production build artifact grep for `/dev/components` and showcase-only strings. |
| Unsafe modal | Native dialog semantics via ARIA, focus trap, focus restore, inert background, Escape/backdrop close, scroll lock; document nested-dialog limitation. |
| Dropdown keyboard/focus bugs | Roving `tabIndex`, disabled items skipped, pointer/keyboard both update active index, outside `pointerdown` closes and restores trigger focus on Escape. |
| Tooltip accessibility | Clone child with `aria-describedby`; hover-only is never the sole access path because focus also reveals it; document limitation for icon-only triggers. |
| Toast announcement spam | Polite live region for non-errors, assertive only for errors; no auto-dismiss for long-form content unless a duration is passed. |
| Duplicate design tokens | Static class strings reference only existing Tailwind theme utilities; no inline colors and no new CSS variables. |
| Circular imports | Per-component folders, no feature imports, one leaf-level `index.ts` barrel; components do not import the barrel internally. |
| Strict TS / ESLint | Explicit types, `readonly` props, `import type`, no `any`; run typecheck and lint after each implementation group. |
| No browser QA available | Report clearly as not performed; run static/build verification and document the limitation. |

## 9. Dependency decision

**No new dependencies will be added.** Lucide React already supplies icons; native elements plus React refs/effects/portals are sufficient for the requested behavior. Adding Radix/Headless UI/Floating UI would introduce a second interaction system and a larger dependency surface than this foundation requires. Any future need for complex nested menus, virtualized lists, or advanced positioning should be revisited in a separate, justified task.

## 10. Audit conclusion

The existing architecture supports the requested work without modification: one i18next instance, one token pipeline, one router, one provider tree. The UI folder is genuinely empty, so there is no duplication risk. Implementation may proceed with the structure and constraints above.
