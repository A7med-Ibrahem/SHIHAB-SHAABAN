# Folder Structure

## Workspace root (`D:\SHIHAB SHAABAN`)
```text
D:\SHIHAB SHAABAN\
  .env.example
  .gitignore
  README.md
  PROJECT_CONTEXT.md                 # created by this documentation task
  package.json
  package-lock.json
  playwright.config.ts
  vite.config.ts
  tsconfig.json
  tsconfig.app.json
  tsconfig.node.json
  eslint.config.js
  index.html
  backend\
  docs\
  e2e\
  public\
  src\
  dist\                              # build output (present)
  test-results\                      # Playwright artifact (.last-run.json)
  node_modules\                      # dependencies (present)
```

Notes:
- No `.git/` directory was detected at workspace root during audit.
- `dist/`, `node_modules/`, `test-results/` exist locally but are not source-of-truth.

## Frontend source (`src/`)
```text
src/
  main.tsx
  vite-env.d.ts
  app/
    App.tsx
    providers/ (AppProviders.tsx, BrandContext.ts, BrandProvider.tsx, index.ts)
  assets/ (.gitkeep only)
  components/
    common/
      LanguageSwitcher.tsx
      RouteErrorPage.tsx
      RoutePlaceholder.tsx
      public/ (PublicNavbar, PublicMobileMenu, PublicFooter, PageHero, PageCTA,
               PageSectionHeading, MediaFrame, ContentIcon, BeforeAfterSlider,
               TransformationGallery, TestimonialCard, WhatsAppLink, publicNavigation.ts)
      seo/ (SeoHead.tsx)
    ui/ (avatar,badge,button,card,checkbox,dialog,dropdown,empty-state,input,
         select,shared,skeleton,spinner,switch,tabs,textarea,toast,tooltip,index.ts)
  config/ (brand.ts, env.ts, imageAssets.ts, whatsapp.ts)
  dev/ (ComponentShowcase.tsx, TransformationPreview.tsx)
  features/
    assessments/ (.gitkeep)
    auth/ (AuthContext.ts, AuthProvider.tsx, authStorage.ts, types.ts, useAuth.ts)
    clients/ (.gitkeep)
    contact/ (empty)
    nutrition/ (.gitkeep)
    progress/ (.gitkeep)
    subscriptions/ (.gitkeep)
    testimonials/ (testimonialData.ts)
    transformations/ (transformationData.ts)
    workouts/ (.gitkeep)
  hooks/ (useBrand.ts, useDocumentLanguage.ts, useDocumentMetadata.ts, useFormatting.ts)
  i18n/
    index.ts
    locale.ts
    documentLanguage.ts
    namespaces.ts
    locales/en.ts
    locales/ar.ts
    locales/pages/ (en.ts, ar.ts, types.ts)
  layouts/
    coach/ (CoachLayout.tsx, coachNavigation.ts, components/, hooks/)
    client/ (ClientLayout.tsx, clientNavigation.ts, components/, hooks/)
    public/ (PublicLayout.tsx)
  lib/api/ (client.ts)
  pages/
    public/
      AboutPage.tsx, ContactPage.tsx, HomePage.tsx, LoginPage.tsx, NotFoundPage.tsx,
      PricingPage.tsx, ProgramsPage.tsx, ServicesPage.tsx, TestimonialsPage.tsx,
      TransformationsPage.tsx
      about/ home/ pricing/ programs/ services/ testimonials/ transformations/ (section components/content)
    coach/ (CoachOverviewPage.tsx, CoachContactInboxPage.tsx, .gitkeep)
    client/ (.gitkeep only)
  routes/
    guards/ (GuestRoute.tsx, ProtectedRoute.tsx)
    AppRoutes.tsx
    clientRoutes.tsx
    coachRoutes.tsx
    publicRoutes.tsx
    placeholderRoute.tsx
    routePaths.ts
  styles/index.css
  types/ (brand.ts, i18n.ts, media.ts)
  utils/ (applyBrand.ts, color.ts, formatting.ts)
```

## Public assets (`public/`)
```text
public/
  robots.txt
  sitemap.xml
  images/
    coach/ (shihab-hero.png, .gitkeep)
    exercises/ (.gitkeep)
    programs/ (.gitkeep)
    services/ (.gitkeep)
    testimonials/ (.gitkeep)
    transformations/ (.gitkeep)
  logo/ (.gitkeep only)
```

## Backend (`backend/`)
```text
backend/
  README.md
  .gitignore
  ShihabShaaban.slnx
  src/
    ShihabShaaban.API/
      ShihabShaaban.API.csproj
      Program.cs
      appsettings.json
      appsettings.Development.json
      ShihabShaaban.API.http
      Properties/launchSettings.json
      Controllers/ (AuthController.cs, ContactMessagesController.cs, HealthController.cs)
      Extensions/ (empty)
      Middleware/ (empty)
    ShihabShaaban.Application/
      ShihabShaaban.Application.csproj
      Common/ApiError.cs
      DTOs/ (Auth/AuthDtos.cs, Contact/ContactMessageDtos.cs)
      Interfaces/ (IAuthService.cs, IContactMessageService.cs, IJwtTokenService.cs, IPasswordHasher.cs)
    ShihabShaaban.Domain/
      ShihabShaaban.Domain.csproj
      Entities/ (User.cs, ClientProfile.cs, ContactMessage.cs, RefreshToken.cs)
      Enums/ (UserRole.cs, ContactMessageStatus.cs)
    ShihabShaaban.Infrastructure/
      ShihabShaaban.Infrastructure.csproj
      Auth/ (JwtOptions.cs, JwtTokenService.cs, PasswordHasherService.cs)
      Data/ (AppDbContext.cs, DevelopmentAccountSeeder.cs, Configurations/*, Migrations/*)
      DependencyInjection/InfrastructureServiceCollectionExtensions.cs
      Services/ (AuthService.cs, ContactMessageService.cs)
  tests/
    ShihabShaaban.UnitTests/
      ShihabShaaban.UnitTests.csproj
      AuthAndContactTests.cs
      DevelopmentAccountSeederTests.cs
```

## E2E / reports / docs
```text
e2e/
  global-teardown.ts
  helpers.ts
  task17.spec.ts

docs/
  design-system.md
  localization.md
  ui-components.md
  reports/
    TASK_05...TASK_08 and TASKS_09_12 audit/implementation reports
    tasks-09-12-evidence/ (README.md, qa-harness.cjs, qa-results.json, screenshots/)

  # New knowledge-base files created by this task:
  PROJECT_OVERVIEW.md
  BUSINESS_REQUIREMENTS.md
  DESIGN_SYSTEM.md
  TECHNOLOGY_STACK.md
  PROJECT_ARCHITECTURE.md
  FOLDER_STRUCTURE.md
  ROUTES_AND_PAGES.md
  COMPONENTS_REFERENCE.md
  TASK_HISTORY.md
  CURRENT_PROJECT_STATUS.md
  ROADMAP.md
  BACKEND_AND_DATABASE.md
  TESTING_AND_QA.md
  AI_DEVELOPMENT_RULES.md
``` 

## Notes
- `src/services/` is documented in README as legacy/superseded by `src/lib/api`; the directory exists in workspace layout but API client is in `src/lib/api/client.ts`.
- `backend/src/ShihabShaaban.API/Extensions` and `Middleware` exist but are empty.