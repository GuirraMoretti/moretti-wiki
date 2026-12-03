# Story 11 — Design

## 1. Unified Content Types & Mappers
- **`src/lib/content/types.ts`**:
  - Add `EntryType = "milestone" | "post" | "research" | "project" | "note" | "honor" | "certification"`.
  - Add `UnifiedEntry` interface representing a row in `public.entries` with typed `metadata`.
  - Keep existing view-model types (`NewsItem`, `Publication`, `Project`, `Note`, `Honor`, `Certification`) so all public UI components (`NewsList`, `NewsBoard`, `ResearchList`, `ProjectsList`, `ProjectsFilterGrid`, `HonorsList`, Notes pages) continue working with zero breaking changes.
- **`src/lib/supabase/mappers.ts`**:
  - Add `mapEntryRow(row)` and pure projection helpers:
    - `entryToNewsItem(entry)`: derives `category` from `metadata.category` or type default (`Publication`, `Project`, `Note`, `Award`, `Certification`, `LinkedIn`), and derives fallback `url` (`/notes/${slug}`, `/research`, `/projects`, etc.) when `entry.url` is null.
    - `entryToPublication(entry)`
    - `entryToProject(entry)`
    - `entryToNote(entry)`
    - `entryToHonor(entry)`
    - `entryToCertification(entry)`

## 2. Repository Layer (`src/lib/content/repository.ts`)
- Update `getRecentNews`, `getPublications`, `getFeaturedProjects`, `getAllProjects`, `getNotes`, `getNoteBySlug`, `getHonors`, `getCertifications` to query `public.entries`:
  - `getRecentNews(limit?)` → `.from("entries").select("*").eq("published", true).eq("show_in_news", true).order("date", { ascending: false }).order("display_order", { ascending: true })`
  - `getPublications()` → `.from("entries").select("*").eq("published", true).eq("type", "research").order("display_order", { ascending: true })`
  - `getFeaturedProjects()` / `getAllProjects()` → `.from("entries").select("*").eq("published", true).eq("type", "project")...`
  - `getNotes()` / `getNoteBySlug(slug)` → `.from("entries").select("*").eq("published", true).eq("type", "note")...`
  - `getHonors()` → `.from("entries").select("*").eq("published", true).eq("type", "honor").order("display_order", { ascending: true })`
  - `getCertifications()` → `.from("entries").select("*").eq("published", true).eq("type", "certification").order("display_order", { ascending: true })`
- Each query wraps with `withFallback(...)` so if `public.entries` has not been migrated yet, the app falls back cleanly to seed data.

## 3. Unified Admin Feed & Server Actions
- **`src/lib/admin/entry-payload.ts`**:
  - Pure helper `buildEntryPayload(formData)` validating `type`, `title.en`, `date` (`YYYY-MM`, defaulting to current UTC month), `slug` (auto-slugified for `note`, `null` otherwise), `show_in_news`, `featured`, `published`, `url`, `image_url`, and constructing the type-specific `metadata` JSONB object.
- **`src/app/admin/(protected)/entry-actions.ts`**:
  - `saveEntryAction(formData)` — inserts or updates `public.entries`, calls `revalidatePath("/", "layout")`.
  - `toggleEntryPublishedAction(id, nextPublished)` — toggles `published`.
  - `toggleEntryNewsAction(id, nextShowInNews)` — quick toggle for `show_in_news` directly from the list row.
  - `deleteEntryAction(id)` — deletes from `public.entries`.
  - `reorderEntriesAction(orderedIds)` — updates `display_order` for drag-and-drop / arrow reordering.
- **`src/components/admin/FeedManager.tsx`** + **`src/app/admin/(protected)/feed/page.tsx`**:
  - Unified composer and filterable feed table/list.
  - Supports `?type=...` URL param so deep links and redirects open pre-filtered.
- **Admin Navigation (`src/components/admin/AdminShell.tsx` & `/admin/page.tsx`)**:
  - Streamline sidebar to: `Overview`, `Profile`, `Feed` (with clean count breakdown by type on Overview).
  - Redirect legacy `/admin/honors`, `/admin/news`, `/admin/research`, `/admin/projects`, `/admin/notes` pages to `/admin/feed?type=...`.

## 4. PDF-Only CV Page (`src/app/[locale]/cv/page.tsx`)
- Fetch only `getSiteProfile()`.
- Render page header (`CV`, subtitle, and `"Open / Download PDF ↗"` anchor pointing to `/resume.pdf` with `target="_blank" rel="noopener noreferrer"`).
- When `profile.cvPdfUrl` is present, render an embedded `<iframe src="/resume.pdf" title={dictionary.nav.cv} ... />` inside a sharp `border border-[var(--color-border)]` container (`h-[82vh] min-h-[720px] w-full`).
- When `profile.cvPdfUrl` is absent, render a clean localized empty-state box.

## 5. Testing Strategy
- Unit tests for `buildEntryPayload` and `entryTo*` mappers (`src/lib/admin/entry-payload.test.ts` and `src/lib/supabase/mappers.test.ts`).
- Component tests for `FeedManager` (switching entry types reveals the right fields, toggling `Show in Recent News`, filtering by type) and PDF-only `CvPage` (renders iframe + download link when PDF exists, renders empty state when missing).
- Full verification gate: `npm test && npm run typecheck && npm run lint && npm run build`.
