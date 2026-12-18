# Story 18 — View Changes

## 1. Navigation & Blog Index (`/[locale]/blog`)
- **Primary Nav:** `Home · About · Blog · Research · Updates · CV`.
- **Toolbar:** Sharp `0px` topic filter buttons (`All` + topics) + search input with `Ctrl K` keycap hint (hidden on mobile).
- **Article Rows:** Hairline-divided list with optional sharp cover thumbnail positioned on the **left** on desktop (`w-40 h-26 shrink-0 object-cover border`) and full-width (`h-40 w-full`) above the title on mobile; title, excerpt, monospace metadata (`Date · Topic · X min read`), and `★ featured` badge.

## 2. Article Focus Reading Room (`/[locale]/blog/[slug]` — `matheus.wiki` Editorial Style)
- **Full Viewport Focus Mode:** Suppresses main `SiteHeader` and `SiteFooter`. Background shifts to warm editorial paper `#fafaf8` (or deep ink `#111111` when toggled to Dark reading mode).
- **Minimal Top Bar (`max-w-[720px]`):** Left `‹ BACK TO BLOG` uppercase sans link; right `36px × 36px` circular Light/Dark reading toggle (`Sun` / `Moon`).
- **Hero Header:**
  - **With cover image:** Wide `max-w-[928px]` 16:9 `rounded-2xl` cover banner with bottom dark gradient overlay holding the white `Playfair Display` `h1` and uppercase metadata (`DATE · AUTHOR · X MIN READ`).
  - **Without cover image:** Classic `max-w-[720px]` typographic header (`Playfair Display` `h1` + uppercase metadata + bottom hairline border).
- **Reading Column (`max-w-[720px]`, single column):**
  - `Source Serif 4` `18–19px` body (`leading-[1.75]`), `Playfair Display` `h2` (`28–30px`) and italic serif pullquotes (`border-l-[3px]`).
  - Framed figures (`border rounded`) with centered `<figcaption>` and click-to-zoom full-viewport Lightbox (`×` / `Escape` / backdrop click).
  - Clean editorial `prism-react-renderer` code blocks with language header bar, 1-click Copy button, and internal horizontal scroll (zero mobile viewport overflow).
  - Responsive horizontally scrollable GFM tables.
- **Minimal Author Signature Footer:** Hairline top border with author name + `Blog · GitHub · LinkedIn · Email` links.

## 3. Admin Authoring (`/admin/feed`)
- Labels `note` entry type as **Blog**, exposes `Featured (★)` toggle, provides monospace Markdown textarea + concise syntax hint, adds 1-click **"Copy Markdown"** button on gallery images, and previews Blog card + rendered Markdown in `EntryLivePreview`.
