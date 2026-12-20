# Story 23 — Acceptance Criteria

## Story
As the site owner, I want my website to be English-only — public pages, admin forms, live previews, SEO metadata, and code — removing every Portuguese/Spanish language path, switcher, dictionary, and translation field, with unprefixed public URLs (already shipped: `/research`, not `/en/research`) and old `/en/...`, `/pt/...` and `/es/...` links permanently redirected to them, so I maintain one language without hidden, half-translated content.

## Context
Publicly the site already serves only English (`ACTIVE_LOCALES = ["en"]`), but PT/ES still exist in the code, dictionaries, admin `LocalizedField` tabs, the `/admin/feed` live preview (`EN | PT | ES`), the blog studio, and the database values.

## Normal Cases

### 1. Public URLs
*Already shipped ahead of this story (Patch 23.0).*
- Public pages have no locale prefix: `/`, `/about`, `/blog`, `/blog/<slug>`, `/research`, `/news`, `/cv`, `/projects` (`/notes` still redirects to `/blog`).
- `/en`, `/pt`, `/es` and `/<lang>/<path>` permanently redirect (`308`) to `/` and `/<path>`, keeping the path and query string (e.g. `/en/blog/my-post?x=1` → `/blog/my-post?x=1`), so links already shared, indexed, or pasted in older email signatures keep working.

### 2. Public Pages
- No language switcher appears in the header (desktop or mobile).
- All UI copy comes from a single English dictionary; `<html lang="en">` on every page.
- Content (profile, entries, blog posts, research intro) renders its English text only.

### 3. SEO
- Each page has an unprefixed `canonical` URL and no `hreflang` alternates (already shipped).
- `sitemap.xml` lists only unprefixed URLs (already shipped); Open Graph `locale` is `en_US`.
- JSON-LD `Person` is unchanged.

### 4. Admin
- Every translatable field (`LocalizedField`) in `/admin/profile`, `/admin/feed`, and the other managers shows a single English input, without `EN | PT | ES` tabs.
- The `/admin/feed` live preview has no locale switcher and always renders English.
- The Blog Studio saves English only.
- Saving any form stores `{ "en": "..." }` for each translatable value.

### 5. Code
- `LOCALES` is `["en"]`; the PT/ES dictionaries, `LanguageSwitcher`, `LOCALE_NAMES`/`LOCALE_LABELS` (if unused), and PT/ES seed values are removed.
- No source file outside tests references `"pt"` or `"es"` as a locale.

## Edge Cases
- **Old PT/ES data in the database:** existing `pt`/`es` keys are ignored on read, and dropped the next time that record is saved. No migration deletes them, so nothing is lost until the owner edits the record.
- **English text missing:** where a value has only `pt`/`es` and an empty `en`, the page shows the existing empty-state or omits the field (no fallback to another language). Before deploying, a check lists such records (see `design.md` §5).
- **Unknown locale segment** (e.g. `/fr/about`): still `404`, as today.
- **Admin routes, `/api/*`, `/agenda`, `/resume.pdf`, `/favicon.ico`:** unaffected by the PT/ES redirects.
- **Signature generator (`/admin/signature`):** unchanged; it is already English-only.
