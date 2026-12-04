# Story 12 — Design

## 1. Token Architecture & Theme Engine
- **`src/app/globals.css`**:
  - Define full semantic token palette under `:root, [data-theme="light"]` and `[data-theme="dark"]`:
    - Surfaces: `--color-bg` (`#fafafa` / `#09090b`), `--color-surface` (`#ffffff` / `#111114`), `--color-surface-subtle` (`#f4f4f5` / `#18181b`)
    - Borders: `--color-border` (`#e4e4e7` / `#27272a`), `--color-border-strong` (`#d4d4d8` / `#3f3f46`)
    - Text: `--color-heading` (`#09090b` / `#fafafa`), `--color-text` (`#27272a` / `#d4d4d8`), `--color-muted` (`#71717a` / `#a1a1aa`)
    - Accent (single signature Teal): `--color-primary` (`#0f766e` / `#2dd4bf`), `--color-primary-hover` (`#0d5f59` / `#5eead4`), `--color-primary-tint` (`#e6f4f1` / `rgba(45, 212, 191, 0.12)`), `--color-on-primary` (`#ffffff` / `#042f2e`)
    - Geometry & Motion: `--radius-sm: 2px`, `--radius-md: 4px`, `--radius-portrait: 8px`, `--shadow-card`, `--shadow-card-hover`, `--duration-fast: 150ms`, `--duration-base: 220ms`, `--ease-out: cubic-bezier(0.22, 1, 0.36, 1)`.
  - Add reusable utility/animation keyframes (`@keyframes ds-fade-up`) inside CSS and wrap motion transforms in `@media (prefers-reduced-motion: no-preference)` so reduced-motion users get zero movement.
- **Theme Persistence (`src/components/ui/ThemeProvider.tsx` & `src/components/layout/ThemeToggle.tsx`)**:
  - Lightweight zero-dependency React context + inline `<head>` bootstrap script reading `localStorage.getItem("gm-theme")` with fallback to `window.matchMedia("(prefers-color-scheme: dark)")`, setting `document.documentElement.dataset.theme`.
  - `src/app/admin/layout.tsx` sets `data-theme="light"` on its root wrapper so `/admin` always resolves light tokens regardless of `<html>` dataset.
- **Typography (`src/app/[locale]/layout.tsx`)**:
  - Load `Geist` (`--font-geist-sans`) and `Geist_Mono` (`--font-geist-mono`) from `next/font/google`, wiring `--font-sans` and `--font-mono` in `globals.css`.

## 2. Design System UI Primitives (`src/components/ui/`)
Create a clean, typed, zero-bloat primitive layer:
- `SurfaceCard.tsx` — unified card wrapper supporting static (`<div>` / `<article>`) or clickable (`CardLink` / `<button>`) modes, `--color-surface` background, `--radius-md` (`4px`), hairline `--color-border`, hover border illumination (`--color-border-strong`), `-1px` lift, and optional thumbnail slot.
- `Badge.tsx` — `variant?: "accent" | "neutral" | "outline"`, `mono?: boolean`, `--radius-sm` (`2px`), crisp uppercase or technical mono styling.
- `Button.tsx` — `Button` and `ButtonLink` supporting `variant?: "primary" | "secondary" | "ghost"` and `size?: "sm" | "md"`, using `--color-on-primary` for accessible contrast in both Light and Dark modes.
- `FilterTabs.tsx` — accessible tab/filter bar (`role="tablist"` or `role="group"`) with smooth active indicator and optional item counts, shared across Home (`All | Builder | Research`), `/projects`, and `/news`.
- `SectionHeader.tsx` & `PageHeader.tsx` — Swiss-grid headers with optional mono eyebrow/count, hairline rule, subtitle, and trailing action (`View all ↗` with diagonal hover shift).
- `TimelineRow.tsx` — compact chronological row (`Geist Mono` date/year column + category `Badge` + title with `ArrowUpRight` glide + concise summary), powering Home *Recent Momentum* and *Select Honors*.
- `Modal.tsx` — Escape-key + backdrop-dismissible accessible modal using `--color-surface` and `--color-border`, replacing hardcoded light modal markup in `NewsBoard.tsx`.
- `EmptyState.tsx` — consistent localized empty-state box.
- `index.ts` — barrel export for clean imports (`@/components/ui`).

## 3. Positioning Copy, Connected Home Lens & Repository Helpers
- **Central Thesis Seed & Dictionary (`src/lib/content/seed.ts`, `src/lib/i18n/dictionaries.ts`)**:
  - Update default `headline` and `bio` seed copy (EN/PT/ES) to articulate the central thesis clearly while keeping `LandingIntro` driven by `SiteProfile` so `/admin/profile` edits continue to work seamlessly.
  - Add localized UI strings in `dictionaries.ts` for:
    - Theme toggle labels (`Switch to dark mode` / `Switch to light mode`)
    - Home lens tabs (`All` / `Builder & Production` / `Research & Academic`)
    - Momentum section label (`Recent Momentum`) and Design System footer link (`Design System`).
- **Home Perspective Classification (`src/lib/content/lens.ts`)**:
  - Pure helper `matchesPerspective(item, lens: "all" | "builder" | "research")` classifying `NewsItem` entries for the Momentum stream based on category/type metadata (e.g., `Publication`, `Research`, `Award`, `Academic`, `Thesis` → `"research"`; `Project`, `Product`, `AI`, `Career`, `Engineering` → `"builder"`; general milestones appear in `"all"` and their closest track) so filtering is deterministic and unit-testable.
- **`src/components/landing/HomeShowcase.tsx` (`"use client"`)**:
  - Wraps the post-Hero Home sections with `FilterTabs` (`all` | `builder` | `research`) and triggers smooth `ds-fade-up` keyframe re-entry on lens change:
    - `all`: Compact Momentum (`NewsList` in timeline mode, top 4) + 50/50 `ProjectsList` (Selected Systems, 2x2 grid) & `ResearchList` (Peer-Reviewed Research, matching `SurfaceCard` elevation) + `HonorsList` (compact `TimelineRow`s).
    - `builder`: Builder Momentum + `ProjectsList`.
    - `research`: Research Momentum + `ResearchList` + `HonorsList`.

## 4. Public Pages Refactor & Living Styleguide
- Update `SiteShell`, `SiteHeader` (`max-w-[1100px]`, tightened padding, deduplicated socials, `ThemeToggle`), `SiteFooter`, `LandingIntro`, `NewsList`, `ProjectsList`, `ResearchList`, `HonorsList`, `ProjectsFilterGrid`, `NewsBoard`, `About`, `Notes`, `Notes/[slug]`, `CV`, and `not-found.tsx` to use `src/components/ui/*` and semantic tokens exclusively (eliminating hardcoded `bg-white`, `text-slate-*`, `border-slate-*`).
- Create `src/app/[locale]/design-system/page.tsx` (`robots: { index: false, follow: true }`) rendering live token swatches, typography specimens, motion rules, and interactive instances of every `src/components/ui/*` primitive.

## 5. Testing Strategy
- Unit tests (`src/lib/content/lens.test.ts`) covering `matchesPerspective` classification for `all`, `builder`, and `research` lenses + edge cases.
- Component tests (`src/components/ui/DesignSystem.test.tsx` and updated `SiteShell.test.tsx` / `LandingPage.test.tsx` / `Subpages.test.tsx`):
  - `ThemeToggle` switches `document.documentElement.dataset.theme` between `light` and `dark` and persists to `localStorage`.
  - `SiteHeader` omits duplicate `Research`/`CV` social icons while keeping `GitHub`, `LinkedIn`, and `Email`.
  - `HomeShowcase` renders 50/50 Builder + Research sections in `All` mode, isolates Builder content in `Builder & Production`, and isolates Research + Honors in `Research & Academic`.
  - `/[locale]/design-system` renders token and component sections across `en`, `pt`, and `es`.
- Full verification gate: `npm test && npm run typecheck && npm run lint && npm run build`.
