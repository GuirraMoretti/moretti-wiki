# Story 21 — Acceptance Criteria

## Story
As the site owner, I want a dedicated, singular Blog Writing Studio (`/admin/blog`, `/admin/blog/new`, `/admin/blog/[id]`) designed specifically for writing articles anywhere on both mobile and desktop — with distraction-free editing, Markdown formatting toolbar, one-tap inline image upload, live Editorial Focus Mode preview, slide-over post settings, instant cloud `Save Draft` + `Publish`, and automatic local recovery so writing is never lost.

## Normal Cases

### 1. Dedicated Blog Studio Index (`/admin/blog`)
- Adds a top-level **Blog** navigation item in `AdminShell` (`Overview`, `Profile`, `Blog`, `Feed`, `Comments`) and updates the Overview **Blog** card to link directly to `/admin/blog`.
- Lists all blog posts (`entries` with `type = 'note'`) ordered newest-first with filter tabs: **All**, **Drafts (`N`)**, and **Published (`M`)**, plus a quick search input.
- Each row shows status badge (`Draft` vs `Published`), title, topic, date, estimated reading time & word count, optional `Featured` badge, and quick actions: **Write / Edit** (opens `/admin/blog/[id]`), **Publish / Move to Draft**, **View Live** (when published), and **Delete**.
- Prominent **`+ New Post`** button opens `/admin/blog/new`.

### 2. Distraction-Free Blog Writing Studio (`/admin/blog/new` & `/admin/blog/[id]`)
- Enters a full-viewport writing canvas (suppressing the standard admin sidebar/header via `AdminShell` while keeping `ProtectedAdminLayout`'s server-side auth gate intact).
- Sticky top bar shows:
  - `← Blog` back link (warns before discarding unsaved edits)
  - Live save state indicator (`Draft` / `Published`, `Saved`, `Saving...`, or `Unsaved changes`) + live word count & estimated reading time
  - View mode switcher: **Write | Split | Preview** on desktop (`lg+`) and **Write | Preview** on mobile (`< lg`)
  - **Settings** drawer button (metadata, slug, topic, excerpt, cover thumbnail, `Featured`, `Show in Recent News`)
  - Explicit **`Save Draft`** action and **`Publish`** (or **`Update`** when already published) primary action
- Clean editorial canvas:
  - Large serif/display **Title** input and subtitle/excerpt prompt directly on warm paper (`#fafaf8`) or clean white canvas
  - Compact **Markdown Formatting Toolbar** (`H2`, `H3`, `Bold`, `Italic`, `Quote`, `Code`, `Code Block`, `List`, `Link`, **`Upload Image`**) that inserts/wraps syntax cleanly at the active cursor/selection without losing focus
  - Generous auto-growing Markdown body editor comfortable on both mobile keyboards and desktop screens

### 3. Seamless Mobile & Desktop Experience
- **Mobile (`< 1024px`):**
  - Single-column touch-first layout with `min-h-[44px]` controls, horizontally scrollable compact formatting toolbar, instant `Write` ↔ `Preview` toggle, and full-height/sheet **Settings** drawer so metadata never crowds the keyboard.
- **Desktop (`>= 1024px`):**
  - Optional side-by-side **Split** mode (Markdown editor on the left, live `EditorialMarkdown` Focus Mode preview on the right), plus keyboard shortcuts (`Cmd/Ctrl+S` to save, `Cmd/Ctrl+B` bold, `Cmd/Ctrl+I` italic, `Cmd/Ctrl+K` link).

### 4. Frictionless Draft Saving & Local Crash/Signal Recovery
- Clicking **`Save Draft`** saves the post immediately to Supabase (`published = false`) without requiring a finished body, topic, or excerpt — if the title is blank, defaults to `"Untitled Draft"` and auto-generates a unique draft slug so quick ideas captured on mobile always save cleanly.
- After the first save from `/admin/blog/new`, the URL updates seamlessly to `/admin/blog/[id]` (via `router.replace`) so subsequent saves update the same draft rather than creating duplicates.
- While typing, unsaved edits auto-backup to `localStorage` (debounced ~800ms, keyed per post `id` or `new`). Re-opening a post with newer local backup shows a calm inline banner with **Restore local draft** and **Discard backup** actions; successful cloud saves clear the local backup automatically.

### 5. One-Tap Inline Image Upload & Insert
- Clicking **Upload Image** in the toolbar (or pasting/dropping an image file into the editor) uploads the image via a protected admin Server Action to Supabase Storage (`site-assets/blog/...`), validates MIME type & `<= 5 MB` size, and inserts `![caption](/api/assets/blog/...)` directly at the current cursor position.
- Uploaded inline image paths are tracked in the entry's `gallery_images` metadata so deleting the blog post cleans up its uploaded Storage assets automatically.

### 6. Post Settings Drawer (Single-Language English)
- Blog Studio is **English-only** (no `EN | PT | ES` language switcher cluttering the writing canvas or settings). When editing an older post that already has `pt`/`es` JSONB fields in Supabase, those existing fields are preserved untouched while edits save cleanly to `en`.
- Opening **Settings** lets the author manage:
  - URL Slug (editable, auto-generated from title when blank)
  - Publish Date (`YYYY-MM`)
  - Topic & Excerpt (also editable inline)
  - Cover Thumbnail via `ThumbnailField` (with crop/re-frame support)
  - `Featured` and `Show in Recent News` checkboxes
  - `Unpublish (Move to Draft)` and `Delete post` actions when editing an existing post

## Edge Cases
- **Auth & Security:** All routes under `/admin/blog/*` remain behind `ProtectedAdminLayout` (`getAdminSession()`) and `src/middleware.ts`; all Server Actions (`saveBlogDraftAction`, `uploadBlogInlineImageAction`, `toggleBlogPublishAction`, `deleteBlogPostAction`) call `requireAdminSupabase()` fail-closed (`app_metadata.role === "admin"`).
- **Empty / Quick Draft on Mobile:** Saving a draft with empty title/body succeeds (defaults title to `"Untitled Draft"`), whereas **Publish** requires a non-empty English title and non-empty body, returning a clear inline error if missing.
- **Slug Uniqueness:** Auto-generated draft slugs avoid collisions; if a manually entered slug conflicts with another entry, returns a clear inline error without losing editor content.
- **Offline / Network Failure on Mobile:** If `Save Draft` fails due to lost connectivity, the editor preserves all content in memory and in `localStorage` backup and shows a clear retry banner.
- **Invalid Image Upload:** Rejecting unsupported file types or files `> 5 MB` shows an inline error banner without modifying cursor text or corrupting the draft.
- **XSS / Preview Safety:** Live preview renders exclusively through `EditorialMarkdown` (safe `react-markdown`, fail-closed `safeBlogUrlTransform` / `safeBlogImageSrc`, zero `dangerouslySetInnerHTML`).
- **Backwards Compatibility:** Existing blog posts created via `/admin/feed` (`entries.type = 'note'`) open, edit, preview, and publish seamlessly in `/admin/blog/[id]` with zero database migration required.
