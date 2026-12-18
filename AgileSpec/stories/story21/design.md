# Story 21 — Design

## 1. Zero Database Schema Changes
- Reuses `public.entries` (`type = 'note'`) directly:
  - `published = false` represents a **Draft**; `published = true` represents a **Published** article.
  - Existing columns (`slug`, `date`, `title`, `summary`, `image_url`, `featured`, `show_in_news`, `metadata.topic`, `metadata.body`, `metadata.thumbnail_frame`, `metadata.gallery_images`) store all blog data cleanly with full compatibility with `/[locale]/blog`, `/[locale]/blog/[slug]`, `/admin/feed`, and Story 20 engagement tables.

## 2. Routing & Full-Viewport Studio Chrome
- **Routes under `src/app/admin/(protected)/blog/`** (automatically inheriting `ProtectedAdminLayout` auth gate):
  - `src/app/admin/(protected)/blog/page.tsx`: Server Component fetching all `entries` with `type = 'note'` (ordered `updated_at desc, created_at desc`) and rendering `BlogStudioIndex`.
  - `src/app/admin/(protected)/blog/new/page.tsx`: Renders `BlogStudioEditor` in new-draft mode (`initialPost = null`).
  - `src/app/admin/(protected)/blog/[id]/page.tsx`: Validates UUID, fetches the `entries` row (`type = 'note'`), calls `notFound()` if missing, and renders `BlogStudioEditor` with `initialPost`.
- **Full-Viewport Focus Mode in `AdminShell.tsx`:**
  - Add `{ label: "Blog", href: "/admin/blog" }` to `ADMIN_NAV_ITEMS` (between `Profile` and `Feed`).
  - When `pathname.startsWith("/admin/blog/") && pathname !== "/admin/blog"`, render `<>{children}</>` without the standard admin header/sidebar so `/admin/blog/new` and `/admin/blog/[id]` own the full viewport on mobile and desktop.
- **Overview Dashboard (`src/app/admin/(protected)/page.tsx`):**
  - Update the `"Notes"` card to `"Blog Posts"` linking to `/admin/blog`.

## 3. Server Actions (`src/app/admin/(protected)/blog-actions.ts`)
- All actions enforce fail-closed `requireAdminSupabase()` (`app_metadata.role === "admin"` + optional `ADMIN_EMAILS`).
- **`saveBlogPostAction(formData: FormData): Promise<BlogSaveResult>`**
  - Returns `{ ok: true; id: string; slug: string; published: boolean; updatedAt: string; imageUrl: string | null; message: string }` or `{ ok: false; error: string }`.
  - Accepts `intent = "draft" | "publish"` (single-language English UI; preserves any existing non-`en` JSONB keys on update without exposing language tabs):
    - For `draft`: defaults blank `title` to `"Untitled Draft"` and auto-generates a unique slug (`slugify(title) + short suffix` if blank or untitled) so quick mobile notes always save.
    - For `publish`: requires non-empty `title` and non-empty `body`.
  - Handles optional cover thumbnail upload/removal/re-crop (`image_file`, `current_image_url`, `remove_image`, `thumbnail_frame`) and merges inline uploaded image URLs into `metadata.gallery_images` so Storage cleanup on delete revokes both cover and inline assets.
  - Upserts/inserts `public.entries` (`type = 'note'`), verifies affected row, revokes replaced Storage paths best-effort, and triggers `revalidatePath("/", "layout")` + `revalidatePath("/admin", "layout")`.
- **`uploadBlogInlineImageAction(formData: FormData): Promise<InlineImageUploadResult>`**
  - Validates `file` via `validateUploadFile(file, "image")` (`<= 5 MB`, JPEG/PNG/WebP/GIF/AVIF).
  - Uploads to `site-assets` under `blog/inline/${Date.now()}-${rand}.${ext}` and returns `{ ok: true; publicUrl: "/api/assets/blog/inline/..."; storageUrl: ... }` so the editor inserts the safe own-domain `/api/assets/...` Markdown image syntax at the cursor.
- **`setBlogPublishedAction(id: string, published: boolean)`** & **`deleteBlogPostAction(id: string)`**:
  - UUID validation, affected-row check, Storage asset cleanup on delete, and cache revalidation.

## 4. Pure Editor & Draft Helpers (`src/lib/admin/blog-studio.ts`)
- **`applyMarkdownAction(text, selectionStart, selectionEnd, action, payload?)`**: Pure, deterministic Markdown formatting helper (`h2`, `h3`, `bold`, `italic`, `quote`, `inlineCode`, `codeBlock`, `list`, `link`, `image`) returning `{ nextText, nextSelectionStart, nextSelectionEnd }`.
- **`countWords(markdown: string): number`**: Strips code fences/punctuation cleanly for accurate live word count alongside `estimateReadingTimeMinutes()`.
- **`getDraftStorageKey(postId: string | null)`** + safe `readLocalDraft` / `writeLocalDraft` / `clearLocalDraft` helpers handling Safari private mode / quota errors gracefully.
- **`buildBlogDraftPayload(...)`**: Pure validation & payload builder for `draft` vs `publish` modes (unit-tested independently of Supabase).

## 5. Client Components (`src/components/admin/`)
- **`BlogStudioIndex.tsx`**:
  - Filter tabs (`All`, `Drafts`, `Published`) + search input + `+ New Post` button + hairline-divided article rows with quick actions (`Edit`, `Publish`/`Unpublish`, `View Live`, `Delete`).
- **`BlogStudioEditor.tsx`**:
  - Manages clean single-language English draft state (`title`, `excerpt`, `topic`, `body`, `slug`, `date`, `featured`, `showInNews`, `published`, cover image, and tracked inline image URLs).
  - Tracks `dirty` state, debounced `localStorage` backup, `beforeunload` warning when dirty, keyboard shortcuts (`Cmd/Ctrl+S/B/I/K`), and `router.replace(\`/admin/blog/${saved.id}\`)` after first save from `/new`.
  - Integrates `EditorialMarkdown` (real-time preview inside the exact warm paper `#fafaf8` Focus Mode reading column) and `ThumbnailField` inside the slide-over **Settings** drawer.

## 6. Testing Strategy
- **`src/lib/admin/blog-studio.test.ts`**:
  - Tests `applyMarkdownAction` for all formatting operations & cursor ranges, `countWords`, `buildBlogDraftPayload` (quick empty draft defaults vs publish validation), and safe local draft storage round-trip.
- **`src/components/admin/BlogStudio.test.tsx`**:
  - `BlogStudioIndex`: filtering by Drafts/Published, search, publish/unpublish & delete actions.
  - `BlogStudioEditor`: typing updates word count/reading time & live Markdown preview, toolbar formatting wraps selection, `Save Draft` calls action with `intent=draft` and clears dirty/local backup, `Publish` validates required fields, Settings drawer opens & updates metadata, and local recovery banner restores unsaved backup.
- Full verification gate: `npm test && npm run typecheck && npm run lint && npm run build`.
