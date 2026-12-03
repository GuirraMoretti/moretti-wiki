# Story 6 — Acceptance Criteria

**Story:** As the site owner, I want to create, edit, reorder, publish/unpublish, and delete profile info, news, honors, projects, publications, and notes (plus upload images and CV PDF) from the admin panel.

## Normal Case

1. **Profile & Media Editor (`/admin/profile`):**
   - Loads `site_profile` (`id = 'main'`) and lets the admin update Full Name, Email, LinkedIn, GitHub, and 3-tab (`EN | PT | ES`) Headline, Bio, Extended Bio, and Availability Callout.
   - Allows uploading a **Headshot image** (`image/*`) and a **CV PDF** (`application/pdf`) directly to the Supabase Storage `site-assets` bucket, saving the public URL to `site_profile` (`headshot_url`, `cv_pdf_url`) and showing a live preview/link.
2. **Collection CRUD (`/admin/honors`, `/admin/news`, `/admin/research`, `/admin/projects`, `/admin/notes`):**
   - Each section lists all records (both published and unpublished) sorted by `display_order` or `date`.
   - Admin can **Create** a new record using a clean 3-tab (`EN | PT | ES`) form.
   - Admin can **Edit** any existing record inline or in a dedicated edit form, including `display_order` (for reordering), `url` / `doi_or_url`, `featured` (projects), and `published` toggle.
   - Admin can **Toggle Published** status directly from the list.
   - Admin can **Delete** a record with confirmation.
3. **Multilingual Fallback:**
   - Only the `EN` field is required on translatable inputs; leaving `PT` or `ES` blank saves cleanly and falls back to `EN` on the public site.
4. **Immediate Public Site Refresh:**
   - Every create, update, toggle, upload, or delete calls `revalidatePath("/", "layout")` so changes appear immediately on `/en`, `/pt`, `/es` and all subpages.

## Edge Cases

1. **Validation:** Required fields (e.g., `EN` title, year/date, unique slug for notes) show clear inline error messages without losing form state or crashing.
2. **Duplicate note slug:** Attempting to create a note with an existing slug returns a friendly error message.
3. **Upload validation:** Rejects oversized files (>5 MB for headshot, >10 MB for CV PDF) or invalid file types with a clear inline error.
4. **Unauthenticated mutation guard:** All Server Actions verify an authenticated Supabase session before performing any write or upload.
5. **Empty collections:** If all items in a collection are deleted, the admin list displays a clean empty-state prompt with a "New" action.
