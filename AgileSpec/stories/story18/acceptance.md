# Story 18 — Acceptance Criteria

## Story
As a visitor and site owner, I want a Supabase-backed `/[locale]/blog` section (replacing `/notes` in primary navigation) featuring a clean searchable index with left-aligned thumbnails, topic filters, `Ctrl+K` live search, and featured badges, paired with a distraction-free `matheus.wiki`-inspired Editorial Focus Mode article reader (`Playfair Display` + `Source Serif 4`, warm paper/dark reading toggle, wide cover hero banner, `720px` single-column essay, syntax-highlighted code blocks with copy, and click-to-zoom images) — manageable from `/admin/feed`.

## Normal Cases

### 1. Primary Navigation, Routes & Backward Compatibility
- Primary navigation (`NAV_ITEMS` in `src/lib/i18n/config.ts`) includes **Blog** (`/[locale]/blog`) alongside `Home`, `About`, `Research`, `Updates`, `CV`.
- Visiting `/[locale]/notes` redirects cleanly to `/[locale]/blog`, and `/[locale]/notes/[slug]` redirects cleanly to `/[locale]/blog/[slug]`.
- `src/app/sitemap.ts` includes `/[locale]/blog` and `/[locale]/blog/[slug]` for all published articles (with `export const revalidate = 60`).
- Blog articles reuse existing `public.entries` (`type = 'note'`, zero DB schema migrations), preserving `slug`, `date`, `title`, `summary` (excerpt), `image_url` (cover), `featured`, `show_in_news`, `published`, `metadata.topic`, `metadata.body`, `metadata.gallery_images`, and `metadata.related_links`.

### 2. Blog Index Page (`/[locale]/blog`)
- Renders inside the standard `SiteShell` (`SiteHeader` + `SiteFooter`) and opens with `PageTitle`.
- Interactive toolbar:
  - **Topic filter tabs:** `All` plus every distinct localized topic present across published articles.
  - **Live search input with `Ctrl+K` / `⌘K` shortcut:** Pressing `Ctrl+K` / `⌘K` focuses search; `Escape` clears/blurs; filters live across title, excerpt, topic, and body.
- Renders published articles newest-first as hairline-divided rows with:
  - Optional sharp cover thumbnail positioned on the **left** on desktop (and full-width above the title on mobile) when `imageUrl` is present.
  - Article title (clickable to `/[locale]/blog/[slug]`), excerpt (`summary`), monospace date, topic tag, computed reading time (`X min read`), and `★ featured` badge when `featured === true`.
- Displays clean localized empty states when no articles exist or when active filters yield zero matches (with a `"Clear filters"` button).

### 3. Editorial Focus Mode Article Reader (`/[locale]/blog/[slug]`)
- **True Focus Mode (Zero Site Chrome):** Entering `/[locale]/blog/[slug]` hides `SiteHeader` and `SiteFooter` completely, replacing them with:
  - Whisper-clean centered top bar (`max-w-[720px]`): `‹ BACK TO BLOG` link on the left and a circular **Light / Dark reading theme toggle** (`#fafaf8` warm paper ↔ `#111111` dark ink) on the right (scoped exclusively to the article reading room, persisted in `localStorage` without affecting the rest of the light-only site).
  - Minimal **Author Signature** footer at the bottom of the article (`Guilherme Lima Moretti` + `Blog · GitHub · LinkedIn · Email`).
- **Editorial Typography & Hero Layout:**
  - Uses `Playfair Display` (`next/font/google`) for `h1`, `h2`, and italic pullquotes, and `Source Serif 4` (`next/font/google`) for long-form body copy in a centered `720px` single reading column (`min-w-0` so code blocks/tables never overflow mobile viewports).
  - When the article has a cover image (`imageUrl`), renders a wide `928px` 16:9 `rounded-2xl` hero banner with gradient overlay displaying the `h1` title and uppercase metadata (`DATE · AUTHOR · X MIN READ`); when no cover image is set, renders the classic `720px` typographic header with bottom hairline border.
- **Rich Markdown Rendering (`react-markdown` + `remark-gfm` + `prism-react-renderer` — zero `dangerouslySetInnerHTML`):**
  - Headings (`h2`/`h3`), paragraphs, `**bold**`, `*italic*`, `` `inline code` ``, ordered/unordered lists, GFM tables (horizontally scrollable on mobile), and italic serif pullquotes (`>`).
  - External links open safely with `target="_blank" rel="noopener noreferrer"`; unsafe schemes (`javascript:`, `data:`, `//`) are neutralized.
  - Fenced code blocks rendered with `prism-react-renderer` (theme synced to reading Light/Dark mode), language header, and 1-click **Copy** button (`Copy` → `Copied`).
  - Inline Markdown images (`![caption](url)`) rendered as framed `<figure>` + centered `<figcaption>` with **click-to-zoom Lightbox** (`Escape` or backdrop click to close).
- Emits per-article SEO metadata (`generateMetadata`) and XSS-safe Schema.org `BlogPosting` JSON-LD (`serializeJsonLd`).

### 4. Admin Authoring in `/admin/feed`
- In `/admin/feed`, the `note` entry type is labeled **"Blog"** (preserving DB `type = 'note'`).
- Blog composer exposes `slug`, `date`, `topic`, `title`, `summary` (excerpt), `featured` checkbox (`★ featured`), `show_in_news` toggle, cover image, gallery images with 1-click **"Copy Markdown"** snippet (`![caption](/api/assets/...)`), and a comfortable monospace Markdown body editor with quick syntax hint.
- `EntryLivePreview` shows Blog index row preview (`★ featured` + reading time) and live rendered Markdown preview.

## Edge Cases
- **Unknown / Unpublished Slug:** Requesting `/[locale]/blog/unknown` or a draft slug returns `404` (`notFound()`).
- **XSS & Unsafe URL Protection:** Raw HTML inside Markdown (`<script>`, `<img onerror=...>`) is never rendered as raw HTML (`react-markdown` without `rehype-raw` escapes it safely). `urlTransform` strictly blocks `javascript:`, `vbscript:`, `data:` (including `data:image/svg+xml`), and protocol-relative `//` URLs.
- **No Cover Image Fallback:** Articles without `imageUrl` render the clean `720px` serif typographic header instead of an empty hero box, and render cleanly without a placeholder thumbnail on `/[locale]/blog`.
- **Mobile Overflow Prevention:** Long code lines and wide GFM tables scroll horizontally inside their containers without breaking the `390px` viewport.
- **Short / Empty Body Reading Time:** `estimateReadingTimeMinutes` always returns at least `1` (`1 min read`).
- **Multilingual Fallback:** Articles authored only in `en` fall back cleanly to `en` when viewed in `pt` or `es`.
