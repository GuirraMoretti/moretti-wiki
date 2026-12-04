# Story 12 — Acceptance Criteria

## Story
As the site owner and visitor, I want a cohesive Swiss-Tech Research Lab Design System (`Geist Sans` + `Geist Mono`, 2px–4px micro-radius, Light + Obsidian Dark mode, reusable `src/components/ui/*` primitives, functional micro-motion, and a `/[locale]/design-system` living styleguide) applied across all public pages, with a tightened centered masthead and a connected 50/50 Builder + Researcher Home UX (`All | Builder | Research` lens switcher and central thesis).

## Normal Cases

### 1. Design Tokens, Typography & Light / Obsidian Dark Theme
- `src/app/globals.css` defines semantic CSS custom properties for both **Light** (`:root`, `[data-theme="light"]`) and **Obsidian Dark** (`[data-theme="dark"]`) modes:
  - Layered monochrome surfaces (`--color-bg`, `--color-surface`, `--color-surface-subtle`), crisp borders (`--color-border`, `--color-border-strong`), high-contrast ink hierarchy (`--color-heading`, `--color-text`, `--color-muted`), and a single accessible Teal accent (`#0f766e` in Light / `#2dd4bf` in Dark, plus `--color-primary-hover` and `--color-primary-tint`).
  - Engineered micro-radius tokens (`--radius-sm: 2px`, `--radius-md: 4px`, `--radius-portrait: 8px`) and subtle elevation tokens (`--shadow-card`, `--shadow-card-hover`).
  - Motion timing tokens (`--duration-fast: 150ms`, `--duration-base: 220ms`, `--ease-out-quart: cubic-bezier(0.22, 1, 0.36, 1)`).
- Public pages load `Geist` (`--font-sans`) and `Geist_Mono` (`--font-mono`) via `next/font/google`, using `Geist_Mono` consistently for dates, years, DOIs, metrics, and technical tags.
- Visitors can toggle between **Light** and **Obsidian Dark** modes from the header (`ThemeToggle`); the choice persists in `localStorage` and defaults to system preference (`prefers-color-scheme`) on first visit without a white/dark flash on load.

### 2. Reusable UI Primitives (`src/components/ui/*`)
- All public views compose shared primitives from `src/components/ui/` (`SurfaceCard`, `Badge`, `Button`, `FilterTabs`, `SectionHeader`, `PageHeader`, `TimelineRow`, `Modal`, `EmptyState`) instead of ad-hoc `bg-white` or `slate-*` utility overrides.
- Interactive elements provide functional Swiss-Tech micro-motion: sliding/smooth active tab indicators, subtle `-1px` hover elevation + border illumination, `2px` diagonal `ArrowUpRight` glide on clickable cards/links, and `6px` fade-up reveal / smooth list reflow when switching filters.

### 3. Tightened Centered Masthead & Global Shell (`max-w-[1100px]`)
- Public layout uses a `max-w-[1100px]` centered container for tighter reading measure and stronger visual cohesion.
- Desktop `SiteHeader` preserves the centered editorial masthead identity (`Guilherme Moretti` + positioning subtitle + centered primary navigation) with tighter vertical padding, top-right `LanguageSwitcher` + `ThemeToggle`, and a deduplicated social strip (`GitHub`, `LinkedIn`, `Email` — removing duplicate `Research` and `CV` icons that already appear in the primary nav).
- Mobile `SiteHeader` includes the `ThemeToggle` alongside `LanguageSwitcher` and hamburger menu with `44px` minimum touch targets.

### 4. Connected 50/50 Home UX (Central Thesis + Perspective Lens + Momentum)
- **Hero (`LandingIntro`):** Presents the portrait alongside the central thesis (*"A Product & Operations builder who understands code — bridging Product, Engineering, and Domain Experts to make AI workflows and product data reliable, measurable, and adopted in production, backed by peer-reviewed Multi-Agent RAG and Product Ops research"*, localized in EN/PT/ES when using default seed/profile copy, while still rendering custom admin-edited `profile.bio` and `profile.callout`), paired with 50/50 dual-pillar summary badges and the availability callout.
- **Interactive Perspective Lens (`HomeShowcase`):** Directly below the Hero, a localized 3-option `FilterTabs` control (`All` · `Builder & Production` · `Research & Academic`) lets visitors tailor the Home page in one click:
  - **`All` (Default — strict 50/50 stature):**
    1. **Recent Momentum (Streaks):** Compact chronological `TimelineRow` stream of the latest updates across both production and research (replacing oversized horizontal thumbnail news boxes on Home).
    2. **Selected Systems (Builder Pillar)** & **Peer-Reviewed Research (Research Pillar):** Rendered with unified `SurfaceCard` architecture, `Geist Mono` metadata, and equal visual weight so neither pillar feels secondary.
    3. **Select Honors & Recognition:** Clean `TimelineRow` list with year and recognition note.
  - **`Builder & Production`:** Filters Home to Builder-side Momentum items (projects, product/career milestones) and **Selected Systems**, hiding purely academic sections for product/engineering visitors.
  - **`Research & Academic`:** Filters Home to Research-side Momentum items (publications, awards, academic milestones), **Peer-Reviewed Research**, and **Select Honors**, hiding corporate/SaaS project cards for academic visitors.

### 5. Full Public Subpages Refactor & Living Styleguide (`/[locale]/design-system`)
- `/about`, `/projects`, `/research`, `/news` (including featured strip, category filter, cards, and detail modal), `/notes`, `/notes/[slug]`, `/cv`, and `not-found.tsx` all consume the Design System tokens and `src/components/ui/*` primitives, rendering cleanly in both Light and Obsidian Dark modes.
- Visiting `/[locale]/design-system` renders a localized Living Styleguide showcasing color tokens, `Geist Sans` & `Geist Mono` typography scales, radius/surface levels, badges, buttons, filter tabs, timeline rows, and cards, with live Light/Dark switching and a subtle link in `SiteFooter`.

## Edge Cases
- **Admin isolation from Dark Mode:** `/admin` and `/admin/login` remain explicitly pinned to `data-theme="light"` so existing admin CRUD forms, cropper modals, and tables never suffer dark-mode contrast regressions even when the visitor selected Dark Mode on the public site.
- **Reduced motion accessibility:** When `@media (prefers-reduced-motion: reduce)` is active, entry reveals, hover translations, and tab transitions degrade to instant/opacity-only state changes with zero transform motion.
- **Empty filtered perspective:** If switching to `Builder & Production` or `Research & Academic` on Home yields zero items in a subsection (e.g., no matching momentum items), empty subsections collapse cleanly or show `EmptyState` without broken headers.
- **SSR hydration safety:** Theme initialization runs via a tiny synchronous `<script>` in the public layout `<head>` and `suppressHydrationWarning` on `<html>` so React 19 never logs hydration mismatches.
- **SEO & indexing:** `/[locale]/design-system` sets `robots: { index: false, follow: true }` (or remains out of primary search focus) so search engines prioritize Guilherme's main profile and content pages.
