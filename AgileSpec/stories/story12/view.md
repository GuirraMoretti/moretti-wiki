# Story 12 — View Specification

## 1. Visual Foundations (Swiss-Tech Research Lab)
- **Container & Grid:** Centered `max-w-[1100px]` (`px-6 sm:px-10`), long-form prose capped at `max-w-[740px]`.
- **Typography:**
  - `Geist Sans` for display titles (`tracking-[-0.03em] font-extrabold`), section headers (`font-bold`), and body copy (`leading-[1.7]`).
  - `Geist Mono` (`tabular-nums`) for dates, years, DOIs, venues, tech-stack tags, and quantitative impact badges.
- **Corner Geometry:** `2px` (`--radius-sm`) on badges/tags, `4px` (`--radius-md`) on cards, buttons, inputs, and modals, `8px` (`--radius-portrait`) on the Hero headshot.
- **Color Modes:**
  - **Light Mode:** `#fafafa` canvas, `#ffffff` elevated cards, `#e4e4e7` borders, `#09090b` headings, `#0f766e` signature Teal accent.
  - **Obsidian Dark Mode:** `#09090b` canvas, `#111114` elevated cards, `#27272a` borders, `#fafafa` headings, `#2dd4bf` luminous Teal accent.
- **Motion Rules:** `150ms–220ms` `cubic-bezier(0.22, 1, 0.36, 1)` transitions; `-1px` card hover lift + border brightening; `2px` top-right glide on `ArrowUpRight` icons; `6px` fade-up reveal on perspective switch; completely disabled under `prefers-reduced-motion: reduce`.

## 2. Tightened Centered Masthead (`SiteHeader`)
- **Desktop (`>= 768px`):**
  - Compact top-to-bottom rhythm (`pt-9 pb-7` instead of sprawling `pt-14 pb-10`).
  - Top-right utility cluster: `EN | PT | ES` `LanguageSwitcher` + `28×28px` `ThemeToggle` icon button (`Sun` / `Moon`).
  - Centered brand title (`text-3xl font-extrabold tracking-[-0.03em]`) + concise mono/muted positioning subtitle directly underneath.
  - Centered horizontal nav bar (`Home`, `About`, `Projects`, `Research`, `News`, `Notes`, `CV`) with crisp `2px` Teal active underline, followed by a subtle centered 3-icon contact strip (`GitHub`, `LinkedIn`, `Email` only — no duplicate `Research`/`CV` icons).
- **Mobile (`< 768px`):**
  - Left: Name + subtitle; Right: `LanguageSwitcher` + `ThemeToggle` + `40×40px` (`4px` radius) menu toggle button, with collapsible drawer below.

## 3. Connected 50/50 Home View (`/[locale]`)
1. **Hero (`LandingIntro`):**
   - Balanced 2-column layout (`190×220px` desktop portrait with `8px` radius + content column).
   - Dual-pillar mono eyebrow strip (`PRODUCT & AI SYSTEMS` · `PEER-REVIEWED RESEARCH`) establishing 50/50 stature immediately.
   - Central thesis copy with crisp bold emphasis + inline `More about me →` link.
   - Engineered availability callout (`border-l-2 border-[var(--color-primary)] bg-[var(--color-primary-tint)] rounded-[4px] px-4 py-3`).
2. **Perspective Lens Bar (`FilterTabs`):**
   - Sticky-friendly or top-anchored segmented bar right below Hero:
     `[ All ]   [ Builder & Production ]   [ Research & Academic ]`
   - Clicking a tab smoothly crossfades/reflows the sections below in `200ms`.
3. **Recent Momentum (`NewsList` — Compact Streaks Mode):**
   - Hairline-divided `TimelineRow` stack inside a clean surface frame (no heavy multi-height thumbnail boxes on Home): `[YYYY-MM mono]` · `[Badge]` · **Title ↗** — short one-line summary.
4. **50/50 Core Pillars (`ProjectsList` & `ResearchList`):**
   - **Selected Systems:** `2×2` grid of `SurfaceCard`s with optional `16:9`/`h-40` top preview, mono category eyebrow, bold title + `ArrowUpRight` glide, concise impact summary, and `Geist Mono` tech-stack `Badge`s.
   - **Peer-Reviewed Research:** Matching `SurfaceCard` stack/grid with identical border, elevation, and typography weight — venue `Badge`, `Geist Mono` year + award/DOI badge (e.g., `WESAAC Best Poster`, `DOI`), bold paper title + `ArrowUpRight` glide, and crisp abstract summary.
5. **Select Honors (`HonorsList`):**
   - Clean `TimelineRow` list pairing recognition icon/thumbnail, bold honor title, context note, and right-aligned `Geist Mono` year.

## 4. Public Subpages & Living Styleguide (`/[locale]/design-system`)
- **Subpages (`/about`, `/projects`, `/research`, `/news`, `/notes`, `/cv`):** Open with `PageHeader`, reuse `FilterTabs` (`/projects`, `/news`), `SurfaceCard`, `Badge`, and `Modal` (`/news` story detail), adapting seamlessly between Light and Obsidian Dark modes.
- **Living Styleguide (`/[locale]/design-system`):**
  - Linked subtly in `SiteFooter` (`Design System`).
  - Sections: **1. Positioning & Design Principles**, **2. Color Tokens (Light & Dark Live Swatches)**, **3. Typography Scale (`Geist Sans` & `Geist Mono`)**, **4. Geometry & Elevation**, **5. Interactive UI Primitives (`Button`, `Badge`, `FilterTabs`, `SurfaceCard`, `TimelineRow`, `EmptyState`)**.
