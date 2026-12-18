# Story 18 — Design

## 1. Libraries & Zero-Migration Reuse
- **Packages:** Install `react-markdown`, `remark-gfm`, and `prism-react-renderer` (pure React JSX rendering — zero `dangerouslySetInnerHTML`, XSS-safe by default, works identically in both the public reader and `/admin/feed` live preview).
- **Fonts:** Load `Playfair_Display` and `Source_Serif_4` via `next/font/google` (CSS variables `--font-playfair` and `--font-source-serif` attached in `src/app/[locale]/layout.tsx`).
- **Database Reuse:** Reuse `public.entries` (`type = 'note'`, zero SQL migrations). Extend `NoteItem` (re-exported as `BlogPost` in `src/lib/content/types.ts`) with `featured`, `imageUrl`, `thumbnailFrame`, `galleryImages`, and `relatedLinks`, mapped in `entryToNote()` (`src/lib/supabase/mappers.ts`). Add `getBlogPosts()` and `getBlogPostBySlug(slug)` in `src/lib/content/repository.ts`.

## 2. Focus Mode Chrome Suppression (`SiteShell.tsx`)
- Add a lightweight `"use client"` wrapper `SiteShellChrome` (or check `usePathname()` inside a small client component used by `SiteShell`):
  - When `pathname` matches `/^\/(en|pt|es)\/blog\/[^/]+\/?$/` (an article detail route), render **only** `<main id="main-content">{children}</main>` without `SiteHeader`, `SiteFooter`, or the `max-w-[1200px]` wrapper, allowing the Editorial Focus Reading Room (`#fafaf8` / `#111111`) to own the entire viewport cleanly while all other pages keep the exact `SiteShell` chrome!

## 3. Shared Markdown Utilities & Components (`src/lib/blog/`, `src/components/blog/`)
- **`src/lib/blog/reading-time.ts`:**
  - `estimateReadingTimeMinutes(markdown: string): number` — strips Markdown/code punctuation, counts words at 200 wpm, floors at `1`.
  - `safeBlogUrlTransform(url: string): string` — allows `https://`, `http://`, `mailto:`, `#anchor`, and single-slash `/...` (rejecting `//`, `javascript:`, `data:`, `vbscript:`); converts Supabase Storage URLs to `/api/assets/...` via `toPublicAssetUrl`.
  - `safeBlogImageSrc(src: string | undefined): string | null` — passes through `toPublicAssetUrl`, allowing only `/api/assets/...`, single-slash `/...`, or `https?://` (rejecting `data:image/svg+xml`, `javascript:`, `//`).
- **`src/components/blog/BlogBoard.tsx`** (`"use client"`):
  - Topic filter tabs (`All` + distinct localized topics), live search `<input>` with `Ctrl+K` / `⌘K` shortcut & `Escape` reset, and hairline-divided article rows with **left-aligned sharp thumbnail** (desktop) / full-width top thumbnail (mobile), title, excerpt, date, topic, reading time, and `★ featured` badge.
- **`src/components/blog/CodeBlock.tsx`** (`"use client"`):
  - Uses `prism-react-renderer` (`Highlight`, `themes.github` for light / `themes.vsDark` for dark) with language header bar, 1-click Copy button (`Copy` → `Copied`), and horizontal scroll container (`overflow-x-auto max-w-full`).
- **`src/components/blog/EditorialMarkdown.tsx`** (`"use client"`):
  - Wraps `<ReactMarkdown remarkPlugins={[remarkGfm]} urlTransform={safeBlogUrlTransform}>` with custom React components:
    - `h2`/`h3`: Playfair Display serif headings with slug IDs.
    - `blockquote`: Italic Playfair Display pullquote (`border-l-[3px]`).
    - `a`: Safe link (external gets `target="_blank" rel="noopener noreferrer"`).
    - `pre` / `code`: Inline code chip vs `CodeBlock` (`prism-react-renderer`).
    - `img`: Framed `<figure>` + `<figcaption>` (from `alt`) that opens a full-viewport Zoom Lightbox (`Escape` / backdrop / close button).
    - `table`: Responsive horizontally scrollable hairline table (`overflow-x-auto`).
- **`src/components/blog/ArticleFocusReader.tsx`** (`"use client"`):
  - Owns the isolated article reading theme (`light` warm paper `#fafaf8` default ↔ `dark` `#111111`, stored in `localStorage` under `moretti-blog-theme`).
  - Top bar (`‹ BACK TO BLOG` + circular Light/Dark toggle button).
  - Wide `928px` 16:9 `rounded-2xl` Hero Cover Banner when `post.imageUrl` is set, OR classic `720px` serif typographic header when unset.
  - Centered `720px` single-column `<article className="min-w-0">` rendering `EditorialMarkdown`, optional `relatedLinks`, and minimal `AuthorSignature` footer (`fullName` + `Blog · GitHub · LinkedIn · Email`).

## 4. Routing, SEO & Admin Integration
- `src/app/[locale]/blog/page.tsx`: Blog index (`revalidate = 60`, `generateMetadata`, `PageTitle`, `BlogBoard`).
- `src/app/[locale]/blog/[slug]/page.tsx`: Article reader (`generateStaticParams`, `generateMetadata`, `buildBlogPostingJsonLd()` via `serializeJsonLd`, `ArticleFocusReader`).
- `src/app/[locale]/notes/page.tsx` & `[slug]/page.tsx`: redirect to `/[locale]/blog` and `/[locale]/blog/[slug]`.
- `src/lib/i18n/config.ts`: add `"blog"` to `NavKey` and `NAV_ITEMS` (`Home | About | Blog | Research | Updates | CV`).
- `src/lib/i18n/dictionaries.ts`: add localized `nav.blog` and `blog` UI strings in EN/PT/ES.
- `src/lib/seo.ts`: add `buildBlogPostingJsonLd(post, profile, locale, siteUrl)`.
- `src/app/sitemap.ts`: add `export const revalidate = 60` and emit `/[locale]/blog` + `/[locale]/blog/[slug]`.
- `src/components/admin/FeedManager.tsx`, `GalleryField.tsx`, `EntryLivePreview.tsx`: label `note` as `"Blog"`, expose `featured` toggle for `note`, monospace Markdown textarea + syntax hint, 1-click **"Copy Markdown"** on gallery items, and live Blog preview with reading time.

## 5. Testing Strategy
- `src/lib/blog/reading-time.test.ts`: reading time calculation, safe URL/image transforms (XSS/SVG/protocol-relative blocking).
- `src/components/blog/Blog.test.tsx`: `BlogBoard` (filtering, search, `Ctrl+K`, `★ featured`, left thumbnail, empty state reset), `ArticleFocusReader` + `EditorialMarkdown` (Focus Mode light/dark toggle, hero cover vs plain header fallback, code block copy button, image lightbox zoom + `Escape`, raw HTML escaping & unsafe URL neutralization).
- Update `SiteShell.test.tsx` (nav includes `Blog`, focus mode hides header/footer on `/en/blog/my-post`), `Subpages.test.tsx`, and `seo.test.ts` (`BlogPosting` JSON-LD + `/blog` sitemap entries).
- Verification gate: `npm test && npm run typecheck && npm run lint && npm run build`.
