# Story 23 — Acceptance Criteria

## Story
As the site owner, I want my website to be English-only — public pages, admin forms, live previews, SEO metadata, and code — removing every Portuguese/Spanish language path, switcher, dictionary, and translation field, while keeping existing `/en/...` URLs working and permanently redirecting old `/pt/...` and `/es/...` links to their English pages, so I maintain one language without hidden, half-translated content.

## Context
Publicly the site already serves only English (`ACTIVE_LOCALES = ["en"]`), but PT/ES still exist in the code, dictionaries, admin `LocalizedField` tabs, the `/admin/feed` live preview (`EN | PT | ES`), the blog studio, and the database values.

## Normal Cases

### 1. Public URLs
- Every public page stays at its current `/en/...` URL (home, About, Blog + posts, Research, News, CV, Notes, Projects). Links already shared, indexed, or pasted in the email signature (`guimoretti.tech/en/research`) keep working unchanged.
- `/` still redirects to `/en`.
- `/pt`, `/es`, `/pt/<path>` and `/es/<path>` permanently redirect (`308`) to `/en` and `/en/<path>`, keeping the path and query string (e.g. `/pt/blog/my-post?x=1` → `/en/blog/my-post?x=1`).

### 2. Public Pages
- No language switcher appears in the header (desktop or mobile).
- All UI copy comes from a single English dictionary; `<html lang="en">` on every page.
- Content (profile, entries, blog posts, research intro) renders its English text only.

### 3. SEO
- Each page has a `canonical` URL under `/en/...` and no `hreflang` alternates (no `languages` / `x-default` entries).
- `sitemap.xml` lists only `/en/...` URLs (unchanged from today); Open Graph `locale` is `en_US`.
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
- **`/en` with trailing slash or uppercase (`/EN/about`):** same behavior as today; no new redirects.
- **Admin routes, `/api/*`, `/agenda`, `/resume.pdf`, `/favicon.ico`:** unaffected by the PT/ES redirects.
- **Signature generator (`/admin/signature`):** unchanged; it is already English-only.
