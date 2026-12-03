# Story 10 — Acceptance Criteria

**Story:** As the site owner, I want Recent News positioned prominently next to the Hero on the landing page, and an optional "Also post to Recent News" toggle when creating Research, Projects, Notes, or Honors in `/admin` so updates flow automatically without double entry.

## Normal Case

1. **Prominent Recent News on Landing Page:**
   - Landing page section order is: **Hero (`LandingIntro`) → Recent News (`NewsList`) → Selected Work (`ProjectsList`, top 4) → Research & Publications (`ResearchList`) → Select Honors (`HonorsList`)**.
   - Recent News renders as a full-width section right below Hero with `matheus.wiki`-style thumbnails.
   - Select Honors renders cleanly at the bottom as its own full-width section.
2. **One-Click "Also post to Recent News" in Admin Create Forms:**
   - When creating a **new** Publication (`/admin/research`), Project (`/admin/projects`), Note (`/admin/notes`), or Honor (`/admin/honors`), the form shows an optional checkbox: **`Also post to Recent News`**.
   - When checked and saved, the Server Action creates the primary item **and** automatically inserts a corresponding row in `public.news` with:
     - `date`: the item's `date` (for Notes) or current `YYYY-MM`
     - `category`: `"Publication"` (Research), `"Project"` (Projects), `"Note"` (Notes), or `"Award"` (Honors)
     - `title`: the item's localized `EN / PT / ES` title
     - `summary`: the item's localized `EN / PT / ES` summary / excerpt / note (falling back to title if note is empty)
     - `url`: the item's external/internal URL (or `/notes/<slug>`, `/research`, `/projects`, `/cv` fallback)
     - `image_url`: reuses the item's uploaded thumbnail (if any)
     - `published`: matches the item's `published` state
   - Both the primary collection and `/news` + `/[locale]` landing page revalidate immediately.
3. **Independent Editing After Creation:**
   - The auto-created News item is a normal `public.news` record that can be edited, featured, unpublished, or deleted independently in `/admin/news`.

## Edge Cases

1. **Editing an existing item:** When editing an existing Research, Project, Note, or Honor, `"Also post to Recent News"` is NOT shown (or defaults unchecked) so routine typo edits never create duplicate News posts.
2. **Primary save fails:** If inserting the primary item fails (e.g., validation error or duplicate note slug), NO orphan News post is created.
3. **Unchecked toggle:** When `"Also post to Recent News"` is unchecked, behavior is identical to before (zero News rows created).
4. **Empty optional summary (e.g., Honor without note):** Falls back cleanly to the Honor's localized title so `news.summary` is never blank.
