# Story 1 — View

## Visual Style & Tokens (`globals.css`)
- **Theme:** Light-only editorial (`#ffffff` page background, `#f8fafc` subtle surface, `#e8e8e8` hairline borders).
- **Primary Accent:** `#0f766e` (deep teal), hover `#0d5f59`, soft tint `#e6f4f1`.
- **Text:** `#252122` headings, `#334155` body copy, `#64748b` muted metadata.
- **Typography:** `Inter`, comfortable body size (`16px`), line-height `1.65`, crisp weight contrast for headings.

## Header Layout (matching `matheus.wiki`)
- Centered wide container (`max-w-[1120px]` / `70em`, generous horizontal padding `px-6 sm:px-10`).
- Minimalist, sharp, **non-rounded** editorial styling (`--radius-card: 0px`, no bubbly pills or circular icon wrappers).
- Clean white header with generous vertical whitespace (`pt-11 pb-8`) and a subtle bottom border (`1px solid #e8e8e8`).
- **Desktop (`>= 768px`):**
  - Top centered identity row: Site title **Guilherme Moretti** (`text-4xl font-extrabold`) centered, with subtitle (`Product Ops / AI Builder + Research`) and the minimalist `EN / PT / ES` text switcher (underlined active locale) at the top-right.
  - Second row directly below: centered horizontal nav bar (`Home`, `About`, `Projects`, `Research`, `News`, `Notes`, `CV`) with crisp bottom underline on the active link.
  - Third row directly below: centered minimalist social icons row (GitHub, LinkedIn, Research, CV, Email) — bare icons, no rounded boxes.
- **Mobile (`< 768px`):**
  - Compact top bar with **Guilherme Moretti** on the left, `EN / PT / ES` switcher + square hamburger menu button on the right.
  - Expanding the menu reveals a clean vertical stack of nav links with generous tap targets (`min-h-[44px]`) plus the social icons row.

## Main Container & Footer
- `<main>` centered (`max-w-[1120px]`), generous vertical padding (`py-10 md:py-14`) for a clean, airy editorial feel.
- Footer separated by a `1px solid #e8e8e8` top border, showing `© 2026 Guilherme Lima Moretti` on the left and clean icon/text links (`Email`, `LinkedIn`, `GitHub`) on the right.
