# Story 6 — Design

## Shared Admin Helpers & Actions
- `src/lib/admin/form-helpers.ts`:
  - Pure, unit-tested helpers for parsing form data into `LocalizedString` JSONB objects (`parseLocalizedField(formData, prefix)`), parsing comma-separated arrays (`parseTechStack(raw)`), and generating URL-safe slugs (`slugify(input)`).
- `src/app/admin/(protected)/crud-actions.ts`:
  - Authenticated Server Actions for every entity, each calling `revalidatePath("/", "layout")` and `revalidatePath("/admin", "layout")` on success:
    - `saveProfileAction` (updates `site_profile` + optional headshot/CV upload to `site-assets` Storage bucket)
    - `saveHonorAction`, `deleteHonorAction`, `togglePublishedAction`
    - `saveNewsAction`, `deleteNewsAction`
    - `savePublicationAction`, `deletePublicationAction`
    - `saveProjectAction`, `deleteProjectAction`
    - `saveNoteAction`, `deleteNoteAction`
  - Every action returns `{ ok: boolean; error?: string; message?: string }` so forms display crisp inline success/error feedback.

## Reusable Admin Form Components (`src/components/admin/`)
- `LocalizedField.tsx` (Client Component):
  - Sharp 3-tab (`EN | PT | ES`) switcher for text inputs or textareas. Keeps all 3 inputs mounted (via hidden/shown CSS) so `FormData` always submits all 3 locales cleanly without losing edits when switching tabs.
- `ProfileEditorForm.tsx`:
  - Edits `site_profile` fields + multipart file inputs for Headshot (`image/*`, max 5 MB) and CV PDF (`application/pdf`, max 10 MB) with current image preview / PDF link.
- `CollectionManager.tsx` (or per-entity client managers: `HonorsManager.tsx`, `NewsManager.tsx`, `ResearchManager.tsx`, `ProjectsManager.tsx`, `NotesManager.tsx`):
  - Clean split/toggle view: list of items with Quick Publish Toggle, Edit button, Delete button (with confirm), plus an expandable Create / Edit form using `LocalizedField`.

## Admin Route Wiring
Replace the 6 Story 5 placeholders under `src/app/admin/(protected)/`:
- `profile/page.tsx`
- `honors/page.tsx`
- `news/page.tsx`
- `research/page.tsx`
- `projects/page.tsx`
- `notes/page.tsx`

Each Server Component fetches all rows (including unpublished) via `createSupabaseServerClient()` and passes them to its Client Manager component.

## Testing Strategy
- Unit tests in `src/lib/admin/form-helpers.test.ts` covering `parseLocalizedField`, `parseTechStack`, `slugify`, and file validation helpers.
- Component tests in `src/components/admin/AdminCrud.test.tsx` covering `LocalizedField` tab switching (preserving values across `EN | PT | ES` tabs) and `HonorsManager` / `ProfileEditorForm` rendering & validation feedback.
