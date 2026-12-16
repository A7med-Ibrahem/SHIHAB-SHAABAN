# Components Reference

## UI primitives (`src/components/ui/`)
Reusable, token-driven, feature-independent primitives. Barrel: `src/components/ui/index.ts`.

| Component | Path | Purpose / notes |
|---|---|---|
| Avatar | `src/components/ui/avatar/Avatar.tsx` | Image/initials avatar; neutral fallback. |
| Badge | `src/components/ui/badge/Badge.tsx` | Status/label badge variants (neutral/success/warning/error/info/brand). |
| Button | `src/components/ui/button/Button.tsx` | Primary action control; variants/sizes/loading/icon support. |
| Card | `src/components/ui/card/Card.tsx` | Card container + Header/Content/Footer composition. |
| Checkbox | `src/components/ui/checkbox/Checkbox.tsx` | Native checkbox with label/description/indeterminate. |
| Dialog | `src/components/ui/dialog/Dialog.tsx` | Accessible modal dialog (focus trap, ESC, backdrop, portal). |
| Dropdown | `src/components/ui/dropdown/Dropdown*.tsx` | Compound menu (`Dropdown`, `Trigger`, `Menu`, `Item`, `Separator`) with roving focus. |
| EmptyState | `src/components/ui/empty-state/EmptyState.tsx` | Empty-data/message block used by galleries and inbox states. |
| Input | `src/components/ui/input/Input.tsx` | Labeled input with helper/error/accessories. |
| Select | `src/components/ui/select/Select.tsx` | Native select wrapper with translated placeholder/options. |
| Skeleton | `src/components/ui/skeleton/Skeleton.tsx` | Decorative loading placeholder. |
| Spinner | `src/components/ui/spinner/Spinner.tsx` | Loading indicator (status/decorative modes). |
| Switch | `src/components/ui/switch/Switch.tsx` | Toggle switch (`role=switch`). |
| Tabs | `src/components/ui/tabs/Tabs.tsx` | Accessible tabs; RTL-aware keyboard behavior. |
| Textarea | `src/components/ui/textarea/Textarea.tsx` | Labeled multiline input. |
| Toast | `src/components/ui/toast/*` | `ToastProvider` + `useToast()`; portal notifications. |
| Tooltip | `src/components/ui/tooltip/Tooltip.tsx` | Hover/focus tooltip for supplementary info. |
| Shared utils | `src/components/ui/shared/cx.ts` | className composition helper. |

## Common/shared components (`src/components/common/`)
| Component | Path | Purpose |
|---|---|---|
| LanguageSwitcher | `src/components/common/LanguageSwitcher.tsx` | EN/AR locale switch (`setAppLocale`, persists `shihab-language`). |
| RouteErrorPage | `src/components/common/RouteErrorPage.tsx` | Route error boundary UI. |
| RoutePlaceholder | `src/components/common/RoutePlaceholder.tsx` | Honest "coming soon" placeholder for unfinished routes. |
| SeoHead | `src/components/common/seo/SeoHead.tsx` | Document/head metadata integration. |
| PublicNavbar | `src/components/common/public/PublicNavbar.tsx` | Sticky public nav, active links, drag/scroll overflow, mobile menu trigger, login/language/WhatsApp actions. |
| PublicMobileMenu | `src/components/common/public/PublicMobileMenu.tsx` | Dialog mobile navigation for public site. |
| PublicFooter | `src/components/common/public/PublicFooter.tsx` | Brand/footer links/contact/social placeholders. |
| publicNavigation | `src/components/common/public/publicNavigation.ts` | Public nav item definitions/labels. |
| PageHero | `src/components/common/public/PageHero.tsx` | Reusable public page hero. |
| PageSectionHeading | `src/components/common/public/PageSectionHeading.tsx` | Section heading pattern. |
| PageCTA | `src/components/common/public/PageCTA.tsx` | CTA section pattern. |
| MediaFrame | `src/components/common/public/MediaFrame.tsx` | Shared media container/artwork/fallback rendering. |
| ContentIcon | `src/components/common/public/ContentIcon.tsx` | Consistent icon wrapper. |
| BeforeAfterSlider | `src/components/common/public/BeforeAfterSlider.tsx` | Accessible draggable before/after comparison (pointer + keyboard + touch-friendly). |
| TransformationGallery | `src/components/common/public/TransformationGallery.tsx` | Horizontal snap carousel with drag/scroll controls and empty state. |
| TestimonialCard | `src/components/common/public/TestimonialCard.tsx` | Testimonial display card. |
| WhatsAppLink | `src/components/common/public/WhatsAppLink.tsx` | WhatsApp CTA/link using configured brand number/helper. |

## Layouts
| Layout | Path | Responsibility |
|---|---|---|
| PublicLayout | `src/layouts/public/PublicLayout.tsx` | Public shell: navbar + outlet + footer/metadata/WhatsApp. |
| CoachLayout | `src/layouts/coach/CoachLayout.tsx` | Protected coach shell with sidebar/topbar/mobile nav. |
| ClientLayout | `src/layouts/client/ClientLayout.tsx` | Protected client shell with topbar/sidebar/bottom nav/more menu. |
| Coach nav config | `src/layouts/coach/coachNavigation.ts` | Grouped coach route items and labels. |
| Client nav config | `src/layouts/client/clientNavigation.ts` | Grouped client route items and labels. |

## Pages (feature-level)

### Public
| Page | Path | Notes |
|---|---|---|
| Home | `src/pages/public/HomePage.tsx` | Composes home sections. |
| About | `src/pages/public/AboutPage.tsx` | Editorial about page. |
| Services | `src/pages/public/ServicesPage.tsx` | Services offering sections. |
| Programs | `src/pages/public/ProgramsPage.tsx` | Programs/categories/process. |
| Transformations | `src/pages/public/TransformationsPage.tsx` | Gallery shell + standards + CTA. |
| Testimonials | `src/pages/public/TestimonialsPage.tsx` | Standards + list/empty state + CTA. |
| Pricing | `src/pages/public/PricingPage.tsx` | Packages/comparison/FAQ; no fake prices. |
| Contact | `src/pages/public/ContactPage.tsx` | Real API submission + validation + WhatsApp fallback. |
| Login | `src/pages/public/LoginPage.tsx` | Real auth login; no registration. |
| NotFound | `src/pages/public/NotFoundPage.tsx` | 404 page. |

### Coach
| Page | Path | Notes |
|---|---|---|
| Overview | `src/pages/coach/CoachOverviewPage.tsx` | Real summary fetch + account panel. |
| Contact Inbox | `src/pages/coach/CoachContactInboxPage.tsx` | Real inbox management UI. |

### Client
No page components yet (`src/pages/client/.gitkeep` only); routes use placeholders.

## Dev-only components
| Component | Path | Notes |
|---|---|---|
| ComponentShowcase | `src/dev/ComponentShowcase.tsx` | UI primitive QA surface (`/dev/components`, DEV only). |
| TransformationPreview | `src/dev/TransformationPreview.tsx` | Fixture-based before/after/gallery QA (`/dev/transformations`, DEV only). |

## Hooks and utilities
| Hook/utility | Path | Purpose |
|---|---|---|
| useBrand | `src/hooks/useBrand.ts` | Access brand tokens/config. |
| useDocumentLanguage | `src/hooks/useDocumentLanguage.ts` | Syncs document locale/dir/font. |
| useDocumentMetadata | `src/hooks/useDocumentMetadata.ts` | Page metadata updates. |
| useFormatting | `src/hooks/useFormatting.ts` | Locale-bound number/currency/date formatting. |
| useAuth | `src/features/auth/useAuth.ts` | Auth context access. |
| apiRequest / ApiError | `src/lib/api/client.ts` | API transport, auth header, 401 refresh-once. |
| applyBrandToDocument | `src/utils/applyBrand.ts` | Publishes brand CSS variables/meta. |
| formatting helpers | `src/utils/formatting.ts` | Intl formatting helpers. |
| whatsapp helpers/config | `src/config/whatsapp.ts` | WhatsApp URL/message construction. |

## Client Management Addendum (2026-12-16)
- `src/pages/coach/CoachClientsPage.tsx` - coach clients list/search/filter/sort/pagination/create dialog; uses existing UI primitives and `useToast().notify`.
- `src/pages/coach/CoachClientProfilePage.tsx` - client detail/edit/status page with confirmation dialog and safe error states.
- `src/features/clients/types.ts` / `src/features/clients/api.ts` - typed API client wrappers over existing `apiRequest`.
- `src/routes/coachRoutes.tsx` - wired real coach client routes replacing placeholders.
