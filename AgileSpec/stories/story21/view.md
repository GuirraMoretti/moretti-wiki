# Story 21 — View Changes

## 1. Admin Navigation & Blog Index (`/admin/blog`)
- `AdminShell` sidebar displays: `Overview` · `Profile` · **`Blog`** · `Feed` · `Comments`.
- `/admin/blog` matches the sharp, light-only editorial admin system:
  - Header with **Blog Studio** title, subtitle, and crisp `#0f766e` **`+ New Post`** button.
  - Filter row: `All (N)` · `Drafts (D)` · `Published (P)` tabs + compact search input.
  - Hairline-divided post rows showing status badge (`Draft` amber-tinted border / `Published` teal-tinted border), bold title, monospace metadata (`YYYY-MM · Topic · X min read · Y words`), and inline `Write` / `Publish` (`Move to Draft`) / `Live ↗` / `Delete` actions.

## 2. Full-Viewport Writing Studio (`/admin/blog/new` & `/admin/blog/[id]`)
- **Top Studio Bar (sticky, `bg-white/95 backdrop-blur border-b`):**
  - Left: `← Blog` link + status pill (`Draft` / `Published`) + quiet save state (`Saved` / `Unsaved` / `Saving...`).
  - Center (desktop `lg+`): `Write` | `Split` | `Preview` segmented tabs; (mobile `< lg`): compact `Write` | `Preview` toggle.
  - Right: `Settings` icon/button, bordered **`Save Draft`** button, and solid `#0f766e` **`Publish`** (or **`Update`**) button.
- **Local Recovery Banner (conditional):**
  - Appears subtly beneath the top bar when a newer `localStorage` backup exists, offering `Restore` and `Dismiss`.
- **Editor Surface:**
  - Warm paper (`#fafaf8`) or clean `#ffffff` distraction-free writing column (`max-w-[760px]` centered in `Write` mode; 50/50 split columns in `Split` mode with live `#fafaf8` Focus Mode `EditorialMarkdown` preview on the right).
  - Compact sticky **Markdown Toolbar** (`H2`, `H3`, `B`, `I`, `Quote`, `Code`, `Block`, `List`, `Link`, `Image`) — horizontally scrollable with `44px` tap targets on mobile, unobtrusive hairline border on desktop.
  - Borderless editorial **Title** input (`Playfair Display` / bold large heading), quiet **Excerpt** input, and full-height Markdown textarea with monospace/editorial readability, plus subtle bottom footer showing word count and reading time.
- **Slide-Over Settings Drawer:**
  - Opens cleanly over the right edge on desktop (`w-[400px]`) and full-width bottom/side sheet on mobile (`min-h-[44px]` close button).
  - Groups: URL Slug, Date (`YYYY-MM`), Topic, Cover Image (`ThumbnailField` with `Edit / Crop Thumbnail`), `Featured` & `Show in Recent News` toggles, and danger zone (`Move to Draft` / `Delete post`).
