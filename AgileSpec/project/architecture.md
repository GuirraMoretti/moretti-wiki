# Architecture

## Overview
Personal academic/engineering portfolio and wiki-style website for Guilherme Lima Moretti, inspired by `matheus.wiki`, paired with a protected Admin Panel for managing multilingual content.

## Tech Stack
- **Framework:** Next.js 15 (App Router) with React 19 and TypeScript (strict mode)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/postcss`) with semantic CSS variables in `src/app/globals.css`; base element styles must live inside `@layer base` so Tailwind utility classes are never overridden.
- **Icons:** `lucide-react`
- **Database & Auth & Storage:** Supabase (PostgreSQL with Row-Level Security, Supabase Auth, Supabase Storage for headshots, thumbnails, and CV PDF)
- **Internationalization (i18n):** URL locale prefix `/[locale]/...` (`en` default, `pt`, `es`).
  - `src/app/(root)/` handles `/` → `/en` redirect with its own root layout; `src/app/[locale]/layout.tsx` validates `locale` via `isValidLocale()`, calls `notFound()` on unsupported locales, generates static params for all 3 locales, and sets `<html lang={locale}>`.
  - `src/lib/i18n/config.ts` owns `LOCALES`, `NAV_ITEMS`, `isValidLocale()`, `buildLocalizedHref()`, and `localizePath()`.
  - `src/lib/i18n/dictionaries.ts` owns typed UI chrome dictionaries (`getDictionary()`) and multilingual content fallback (`resolveLocalizedText()`), always falling back to `en` when `pt` or `es` is missing/blank.
- **Testing:** Vitest + React Testing Library (`jsdom`, `@testing-library/jest-dom`, `@testing-library/user-event`); verification gate is `npm test && npm run typecheck && npm run lint && npm run build`.
- **Deployment:** Vercel

## Main Modules
- `src/app/(root)/` — Root redirect (`/` → `/en`)
- `src/app/[locale]/` — Public localized pages (Landing, About, Projects, Research, News, Notes, CV) + `not-found.tsx`
- `src/app/admin/` — Protected Admin Panel with dedicated `noindex, nofollow` root layout, `/admin/login`, `src/middleware.ts` (`/admin/:path*` SSR session refresh + redirect), `src/lib/supabase/auth.ts` (`getAdminSession()` using pure Supabase Auth), auth actions (`src/app/admin/actions.ts`), and full CRUD + Storage upload Server Actions (`src/app/admin/(protected)/crud-actions.ts`) triggering `revalidatePath("/", "layout")` on every mutation. `next.config.ts` sets `serverActions.bodySizeLimit = "12mb"` for media/CV uploads.
- `src/lib/admin/` — Pure form parsing (`parseLocalizedField`, `parseTechStack`, `slugify`, `reorderList`), upload validation (`validateUploadFile`), cover-fit crop math (`crop-math.ts` / `computeCropTransform`), and news cross-post payload builder (`news-crosspost.ts`) helpers.
- `src/components/admin/` — `AdminLoginForm`, `AdminShell`, 3-tab `LocalizedField`, drag-and-drop `ThumbnailField` with live preview & `ImageCropModal` (zero-dependency Pointer Events + HTML5 `<canvas>` cropper), `ProfileEditorForm`, and per-collection CRUD managers (`HonorsManager` with drag-and-drop reorder, `NewsManager`, `ResearchManager`, `ProjectsManager`, `NotesManager`).
- `src/lib/supabase/` — Environment detection (`env.ts`), browser client (`client.ts`), stateless public client + cookie-aware SSR client (`server.ts`), auth session helper (`auth.ts`), and pure `snake_case` → `camelCase` row mappers (`mappers.ts`) using `@supabase/supabase-js` and `@supabase/ssr`.
- `src/lib/content/` — Typed content layer (`types.ts`, `seed.ts`, `repository.ts`) using `LocalizedString` (`Partial<Record<Locale, string>> & { en: string }`). Queries live Supabase PostgreSQL when `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are configured, falling back gracefully to local seed data if unconfigured or on runtime query error.
- `src/lib/i18n/` — Locale routing config, UI dictionaries, and EN-fallback helpers
- `src/app/resume.pdf/route.ts`, `src/app/api/headshot/route.ts`, `src/app/api/assets/[...path]/route.ts` — Own-domain ISR proxy routes streaming Supabase Storage `site-assets` so raw `*.supabase.co` URLs are never exposed publicly.
- `src/lib/seo.ts` — Canonical site URL resolution (`NEXT_PUBLIC_SITE_URL` → `VERCEL_URL` → localhost), `hreflang` alternates, and XSS-safe Schema.org `ProfilePage` JSON-LD serialization, paired with native `src/app/sitemap.ts` and `src/app/robots.ts` (disallowing `/admin`). Public pages use `revalidate = 60` ISR plus on-demand `revalidatePath("/", "layout")` on admin mutations.
- `src/components/layout/` — `SiteShell`, `SiteHeader`, `LanguageSwitcher`, `SiteFooter`, `PlaceholderSection`
- `src/components/shared/` — `CardLink` (unified external `target="_blank" rel="noopener noreferrer"` and localized internal `<Link>` wrapper)
- `src/components/landing/` — `SectionHeader` and summary landing sections (`LandingIntro`, `HonorsList`, `NewsList`, `ResearchList`, `ProjectsList`)
- `src/components/pages/` — Subpage primitives (`PageTitle`, `ProjectsFilterGrid`, `CvPrintButton`) powering `/about`, `/projects`, `/research`, `/news`, `/notes`, `/notes/[slug]`, and `/cv`

## Architectural Constraints
- Public pages must work cleanly with Server Components and fast static/ISR or cached reads.
- All admin mutations must require an authenticated Supabase session and enforce RLS policies in PostgreSQL.
- Private repository data (e.g., personal finances, job-search internals) must never be committed or exposed.
- Keep `AgileSpec/` living documents synchronized through the Specification Alignment Loop after each story.
