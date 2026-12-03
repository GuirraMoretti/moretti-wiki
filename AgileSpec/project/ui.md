# UI Guidelines

## Visual Direction
Inspired by `matheus.wiki`: **light-only**, clean, minimalist, **sharp / non-rounded** (`--radius-card: 0px`) editorial academic/engineering homepage with wide breathing room, high readability, and zero visual clutter. No dark mode toggle, no bubbly pills or circular icon wrappers.

## Layout Conventions
- **Wide centered container:** `max-w-[1200px]` with generous horizontal padding (`px-6 sm:px-12`) and airy vertical rhythm (`py-12 md:py-16`).
- **Top header & navigation (matching `matheus.wiki`):**
  - Centered site name (`Guilherme Moretti`) + positioning headline (`Product Ops / AI Builder + Research`), with a minimalist underline-style `EN / PT / ES` text switcher at top-right.
  - Centered horizontal navigation bar directly below (`Home`, `About`, `Projects`, `Research`, `News`, `Notes`, `CV`) with wide link spacing (`gap-10`) and crisp `#0f766e` bottom underline on the active link.
  - Centered minimalist social icon row directly below the nav (GitHub, LinkedIn, Research, CV, Email) — bare icons without borders or circles.
  - Collapses cleanly into a square hamburger menu on mobile (`< 768px`) with `min-h-[44px]` tap targets and social icons at the bottom of the drawer.
- **Intro block:** Two-column balanced layout (`md:flex-row md:items-stretch md:gap-10`) with a **rounded portrait headshot (`rounded-xl` / `12px`, `220×250px` on desktop)** — the sole rounded visual element matching `matheus.wiki`'s `.landing-headshot` — alongside bio copy (with safe `**bold**` inline support) and a sharp `#e6f4f1` availability callout box underneath.
- **Section shells (`SectionHeader`):** Clear section heading (`text-2xl font-bold`) with `2px` bottom border (`#e8e8e8`), paired with a right-aligned `View all` link when linking to a full subpage. Empty sections are omitted cleanly.
- **Content cards:** Sharp hairline border (`#e8e8e8`), `0px` radius, subtle hover border darkening + shadow (`--shadow-card-hover`), tabular monospace dates/years (`font-mono`). Following `matheus.wiki`, every Honor, News, Research, and Project card/row with a `url` is clickable as a whole (`CardLink`), with external links secured via `target="_blank" rel="noopener noreferrer"`.
- **Subpages:** Every dedicated page opens with `PageTitle` (`text-3xl font-extrabold`, optional subtitle, `border-b-2`). Long-form reading columns (`About`, `Notes` detail) cap at `max-w-[780px]`. Empty collections render a clean localized empty-state box. `/cv` hides interactive print/download controls in print media (`print:hidden`).
- **Landing page section order:** Hero (`LandingIntro`) → Recent News (`NewsList`, latest 4) → Selected Work (`ProjectsList`, top 4 in `2×2` grid) → Research & Publications (`ResearchList`) → Select Honors (`HonorsList`).
- **Honors list:** Compact hairline-divided rows with teal icon, bold title + short note, and right-aligned monospace year.

## Color, Typography & CSS Conventions
- **Background:** `#ffffff` (`--color-bg`), `#f8fafc` (`--color-surface`)
- **Primary Text / Headings:** `#252122` (`--color-heading`), `#334155` (`--color-text`)
- **Muted Text:** `#64748b` (`--color-muted`)
- **Primary Accent:** `#0f766e` (`--color-primary`, hover `#0d5f59`) with soft tint `#e6f4f1` (`--color-primary-tint`) for callouts and highlights.
- **Typography:** `Source Sans 3` (`Source Sans Pro` family via `next/font/google`), `line-height: 1.65–1.7`, crisp weight contrast (`font-black` site title, `font-bold` headings).
- **Tailwind v4 rule:** All base HTML element rules in `src/app/globals.css` must be wrapped in `@layer base` so utility color classes on links/buttons are never overridden.

## Admin Panel UI
- Shares the same light-only, sharp (`0px` radius), `#0f766e` aesthetic and typography tokens as the public site, with a 2-column layout (`w-52` left sidebar + workspace).
- Translatable fields use the 3-tab `EN | PT | ES` `LocalizedField` control (all 3 inputs remain mounted so switching tabs never loses edits; `PT`/`ES` optional with `EN` fallback).
- Every CRUD view uses a consistent top bar (`+ Add New`), inline status/error banners, drag-and-drop media uploaders with instant live preview + interactive pan/zoom `ImageCropModal`, and hairline-divided lists with `Publish/Unpublish`, `Edit`, and `Delete` actions (plus drag-and-drop reordering on Honors).
