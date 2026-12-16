# Localization — SHIHAB SHAABAN

Supported locales: `en` (LTR) and `ar` (RTL). English is the only first-visit default; browser
language is never detected.

## Architecture

- One i18next instance: `src/i18n/index.ts`, wired through `I18nextProvider` in `AppProviders`.
- Locale rules and storage: `src/i18n/locale.ts`.
- Document synchronization: `src/i18n/documentLanguage.ts` and `useDocumentLanguage()`.
- Resources: `src/i18n/locales/{en,ar}.ts`, grouped into namespaces declared in
  `src/i18n/namespaces.ts`.
- Formatting: `src/utils/formatting.ts`, bound to the active locale by `useFormatting()`.

## Namespaces

| Namespace | Current keys |
| --- | --- |
| `translation` (default) | `app.*` scaffold status text |
| `common` | Save, Cancel, Edit, Delete, Search, Loading, Submit, Back, Next, Close, Confirm, Yes, No |
| `navigation` | Home, About, Services, Programs, Contact, Login, Dashboard |
| `language` | English, Arabic, Change language, AR / EN codes |
| `brand` | Name and descriptor, derived from `src/config/brand.ts` |

Future areas (public, auth, coach, client, workouts, nutrition, assessments, subscriptions,
payments, notifications, settings, validation) are added as new namespaces in
`src/i18n/namespaces.ts` plus matching resource keys; no new i18next instance is needed.

Use `useTranslation('common')` and keys such as `t('save')`, or the default namespace with
`t('app.scaffoldTitle')`. Never branch on `language === 'ar'` to produce user-facing strings.

## Persistence

`localStorage` key: `shihab-language`. Values are validated against `en` / `ar`. Missing, invalid,
or inaccessible storage falls back to English. `setAppLocale()` changes i18next first, then writes
the preference only on an actual change; the saved value is read once at module load so the first
render already uses it. `index.html` ships `lang="en" dir="ltr"` for first visits, and
`applyDocumentLanguage(initialLocale)` runs before React renders for returning visitors.

## RTL / LTR

`applyDocumentLanguage()` is the only code that writes `html.lang`, `html.dir`, and
`--brand-font-active`. Direction uses `getDirection(locale)`; text alignment uses `text-align: start`.
Prefer logical utilities (`ps-*`, `pe-*`, `ms-*`, `me-*`, `start-*`, `end-*`, `text-start`) over
physical left/right ones in future components.

## Formatting

`formatNumber`, `formatCurrency`, `formatDate` use `en-US` for English and `ar-EG` for Arabic;
currency defaults to EGP. Pass an `AppLocale` explicitly, or use `useFormatting()` to bind them to
the active language. Technical identifiers, phone numbers, and codes should stay as plain strings —
do not route them through `formatNumber()` if Latin digits are required. Use the Intl
`numberingSystem: 'latn'` option where Latin digits are needed for a numeric value.
