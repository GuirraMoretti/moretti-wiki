# Story 10 — Design

## Pure Cross-Post Payload Builder (`src/lib/admin/news-crosspost.ts`)
- `buildCrossPostNewsPayload(input)`: Pure, unit-tested helper constructing the `public.news` insert object for `"publication" | "project" | "note" | "honor"` items:
  - Maps entity kind to default category (`Publication`, `Project`, `Note`, `Award`).
  - Uses provided `date` (Notes) or formats current UTC `YYYY-MM`.
  - Computes fallback link (`/notes/${slug}`, `doiOrUrl || "/research"`, `url || "/projects"`, `url || "/cv"`).
  - Reuses `imageUrl ?? null` and falls back `summary` to `title` if `summary.en` is empty.

## Server Actions (`src/app/admin/(protected)/crud-actions.ts`)
- In `saveHonorAction`, `savePublicationAction`, `saveProjectAction`, and `saveNoteAction`:
  - Only when creating (`!id`) and `formData.get("also_post_news") === "on"`:
    - After the primary insert succeeds, insert the payload from `buildCrossPostNewsPayload(...)` into `public.news`.
    - Return a clear confirmation message (e.g., `"Project created and posted to Recent News."`).

## Admin Forms
- Add the `"Also post to Recent News"` checkbox (visible only when `editing === "new"`) to:
  - `src/components/admin/ResearchManager.tsx`
  - `src/components/admin/ProjectsManager.tsx`
  - `src/components/admin/NotesManager.tsx`
  - `src/components/admin/HonorsManager.tsx`

## Landing Page Reordering (`src/app/[locale]/page.tsx`)
- Move `<NewsList />` (full-width, non-compact, showing latest 4 updates with `matheus.wiki`-style thumbnails) adjacent to `<LandingIntro />` per approved placement.
- Render `<HonorsList />` cleanly at the bottom as its own full-width section.

## Testing Strategy
- Unit tests in `src/lib/admin/news-crosspost.test.ts` covering all 4 entity types (Research, Project, Note, Honor), URL fallbacks, summary fallback, and `YYYY-MM` date formatting.
