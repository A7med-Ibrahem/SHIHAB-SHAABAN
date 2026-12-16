# Tasks 09–12 — Browser QA Evidence

Date: 2026-12-14
Scope: Public Services, Programs, Transformations, Testimonials, and Pricing pages (`/services`, `/programs`, `/transformations`, `/testimonials`, `/pricing`), plus Home and About regression checks.
Harness: Chrome DevTools Protocol via `qa-harness.cjs` (no test dependency added to the project).

## Artifacts

| File | Contents |
| --- | --- |
| `qa-results.json` | Full per-viewport metrics, console/network error bundles, interaction results, and language-switch results |
| `screenshots/` | 61 full-page PNG captures (EN and AR across five widths, Home/About regressions, preview and language-switch evidence) |
| `qa-harness.cjs` | Reproducible local CDP harness used for this run |

## Page QA matrix

| Viewport | Touch emulation | Routes captured |
| --- | --- | --- |
| 360 × 780 | Yes | Five new pages, EN + AR |
| 390 × 844 | Yes | Five new pages plus Home/About, EN + AR |
| 768 × 1024 | Yes | Five new pages, EN + AR |
| 1024 × 900 | No | Five new pages, EN + AR |
| 1440 × 900 | No | Five new pages plus Home/About, EN + AR |

Total: **58 page captures**. Evidence also includes `preview-1440.png`, `preview-390.png`, and `language-switch-ar-1440.png`.

## Results

| Check | Result |
| --- | --- |
| Horizontal overflow (`scrollWidth − innerWidth > 1`) | 0 failures at every viewport |
| Untranslated key leakage in rendered text | 0 occurrences |
| Missing document title, description, or `h1` | 0 pages |
| Console errors, uncaught exceptions, failed requests, HTTP ≥ 400 | 0 across all page runs |
| Document direction | LTR for EN, RTL for AR on every page |
| Transformation/Testimonial empty states | Present on every viewport in both locales |
| Home/About regressions | No overflow, metadata, or error findings |

## Interaction QA (dev-only preview route)

The preview route `/dev/transformations` renders five clearly labelled QA fixtures, three of which pass the publication/consent filter.

| Interaction | Result |
| --- | --- |
| Filtered record count | 3 of 5 (published + granted only) |
| Consent-declined record visible | No |
| Draft record visible | No |
| BEFORE / AFTER labels | Visible in the comparison widget |
| Slider initial value | 50 |
| Slider ARIA range / value text | 0–100, “Divider at 50 percent” |
| Mouse drag | 50 → 80 |
| Keyboard ArrowRight on focused handle | 80 → 82 |
| Gallery arrow control | `scrollLeft` 4 → 176 |
| Gallery mouse drag | `scrollLeft` 0 → 176 |
| Touch slider drag at 390 px | 50 → 75 |
| Touch gallery swipe at 390 px | `scrollLeft` 4 → 356 |
| Vertical touch swipe starting on comparison surface | Page `scrollY` 0 → 239 |

## Language switch

At 1440 px on `/pricing`:

| State | `lang` | `dir` | Title |
| --- | --- | --- | --- |
| Before | `en` | `ltr` | Coaching Packages & Pricing \| SHIHAB SHAABAN |
| After | `ar` | `rtl` | الباقات والأسعار \| SHIHAB SHAABAN |
| Restored | `en` | `ltr` | Coaching Packages & Pricing \| SHIHAB SHAABAN |

A `window.__qaMarker` value survived the switch, proving the page did not reload. The active locale persisted as `shihab-language=ar` and was restored to English afterwards.

## Screenshot naming

- `en-{width}-{page}.png` and `ar-{width}-{page}.png`
- `{width}`: `360`, `390`, `768`, `1024`, `1440`
- `{page}`: `services`, `programs`, `transformations`, `testimonials`, `pricing`, plus `home` and `about` at 390/1440
- `preview-1440.png`, `preview-390.png`, `language-switch-ar-1440.png`

## Reproduction

1. Start the app on the tested port: `npm run dev -- --port 4173 --strictPort`
2. Run the harness: `node docs/reports/tasks-09-12-evidence/qa-harness.cjs`

The harness expects Chrome at `C:\Program Files\Google\Chrome\Application\chrome.exe`, writes to this folder, and uses an isolated profile under the local temp directory. It clears that profile before each run.

## Notes

- The transformation preview uses explicit QA fixtures (`Preview record A/B/C/...`) only in development. Production source arrays remain empty, so no fabricated client is rendered on the public site.
- The build reports a chunk-size advisory for the main JS bundle (≈602 kB, ≈161 kB gzip). The build succeeds; no functional failure is associated with the warning.
