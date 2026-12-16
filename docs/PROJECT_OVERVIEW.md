# Project Overview

## Project identity
| Field | Value |
|---|---|
| Name | **SHIHAB SHAABAN — Personal Training & Fitness Coaching** |
| Brand descriptor | Personal Training & Fitness Coaching |
| Product type | Personal fitness coaching platform for one coach |
| Coach | Shihab Shaaban (single coach only) |
| Primary languages | English (default), Arabic |
| Primary market/currency default | Egypt / EGP |
| Workspace | `D:\SHIHAB SHAABAN` (no `.git` repo detected at root during audit) |

## What this project is
A premium, dark-themed coaching platform for a single personal trainer (Shihab Shaaban). It combines:
- a **public marketing website** (home, about, services, programs, transformations, testimonials, pricing, contact),
- a **coach private area** (dashboard overview + real contact inbox; other modules planned/placeholders),
- a **client private portal** (route shell/placeholders; future real client experience),
- and an **ASP.NET Core backend** for real contact-message capture, authentication, and coach inbox operations.

## Problem it solves
- Gives the coach a professional branded web presence for online and offline coaching.
- Captures contact inquiries from potential clients and stores them in a real database.
- Gives the coach a protected inbox/dashboard to review and manage contact messages.
- Establishes the technical foundation for future coach-managed client accounts, personalized plans, progress tracking, and before/after records — without exposing fake data.

## Target users
| User | Access | Current state |
|---|---|---|
| Public visitor | Public pages, contact form, WhatsApp CTA, language switch | Implemented |
| Coach (Shihab Shaaban) | `/coach` protected area | Login + overview + contact inbox implemented; other modules placeholders |
| Client | `/client` protected area | Route exists behind Client role guard; development seed client exists; portal pages are placeholders |
| Developer / QA | Dev-only routes (`/dev/*`) in development builds | Implemented (stripped from production by Vite `import.meta.env.DEV`) |

## Core platform capabilities (business intent)
- Men and women.
- Online coaching and offline/gym coaching.
- Arabic and English, with proper RTL/LTR behavior.
- Coach-managed clients (coach creates/manages accounts; no public registration).
- Personalized workout and nutrition plans (planned).
- Client progress tracking (planned).
- Before & After progress photos (planned, real coach-approved records only).
- Private client portal (planned/placeholder shell exists).
- Coach dashboard and management tools (partially implemented).

## What this project is NOT
- Not a multi-coach marketplace/SaaS.
- Not a self-serve client signup product.
- Not an e-commerce/payment-gateway product (WhatsApp handles payments).
- Not a fake-demo portfolio with invented clients, testimonials, prices, or transformation results.

## Current product reality (important)
The UI contains many planned areas as **honest placeholders** or **empty states**. This is intentional:
- Transformations/testimonials public pages are real page shells with no fabricated records.
- Pricing shows packages/comparison/FAQ structure but no invented numeric prices (`Contact for pricing`).
- Coach/client sidebar items mostly route to "Coming soon" placeholders.
- Real backend data currently exists only for users/auth refresh tokens/contact messages and minimal dev client profile.

## Source-of-truth files
- Product/setup: `README.md`, `backend/README.md`
- Brand/tokens: `src/config/brand.ts`, `src/styles/index.css`, `docs/design-system.md`
- Localization: `src/i18n/*`, `docs/localization.md`
- Routes: `src/routes/routePaths.ts`, `src/routes/AppRoutes.tsx`
- Backend API: `backend/src/ShihabShaaban.API/Controllers/*`, `backend/src/ShihabShaaban.API/Program.cs`
- Task evidence: `docs/reports/*`, conversation checkpoint for Task 17/17.1.