# Story 11 — Acceptance Criteria

## Story
As the site owner, I want a unified `entries` content model and single `/admin/feed` composer (where Milestones, Posts, Research, Projects, Notes, Honors, and Certifications share one source of truth with a `Show in Recent News` toggle), and I want the `/cv` page to be PDF-only.

## Normal Cases

### 1. Unified Feed Data Model (`public.entries`)
- All 7 content types (`milestone`, `post`, `research`, `project`, `note`, `honor`, `certification`) are stored as rows in `public.entries` with shared base fields (`type`, `date`, `year`, `title`, `summary`, `url`, `image_url`, `show_in_news`, `featured`, `display_order`, `published`) and type-specific `metadata` JSONB.
- An idempotent SQL migration (`supabase/migrations/20261203000003_unified_entries.sql`) creates `public.entries` with RLS policies and `GRANT`s, and copies existing rows from `news`, `publications`, `projects`, `notes`, `honors`, and `certifications` into `public.entries` without losing data or duplicating IDs.
- Public pages read seamlessly from `public.entries`:
  - **Recent News (Home) & `/[locale]/news`**: renders published entries where `show_in_news = true`, sorted newest-first (`date DESC`, then `display_order ASC`).
  - **Research & Publications (Home & `/[locale]/research`)**: renders published entries where `type = 'research'`.
  - **Selected Work (Home) & `/[locale]/projects`**: renders published entries where `type = 'project'` (Home filters `featured = true`).
  - **Notes (`/[locale]/notes` & `/[locale]/notes/[slug]`)**: renders published entries where `type = 'note'`.
  - **Select Honors (Home)**: renders published entries where `type = 'honor'`.
  - **Certifications**: published entries where `type = 'certification'` appear in Recent News when `show_in_news = true` and in `/[locale]/about` (if displayed) or future views.

### 2. Unified Admin Composer (`/admin/feed`)
- `/admin/feed` provides a single workspace to create, filter, edit, reorder, publish/unpublish, toggle `Show in Recent News`, and delete any entry across all 7 types.
- Selecting an **Entry Type** in the composer dynamically displays only the fields relevant to that type (e.g., `Milestone` shows Title, Summary, Date, Category, Image, Link; `Research` adds Venue & Link Label; `Project` adds Badge, Category, Tech Stack, Featured; `Note` adds Slug, Topic, Body; `Honor` adds Display Year; `Certification` adds Issuer & Display Year).
- Editing or unpublishing an entry updates **both** its dedicated page (e.g., `/research`) and the News feed (`/` & `/news`) simultaneously because they read the exact same row.
- When filtered to `Honor`, `Project`, or `Research`, the admin can drag-and-drop (or click `↑`/`↓`) to reorder items.
- Legacy admin URLs (`/admin/honors`, `/admin/news`, `/admin/research`, `/admin/projects`, `/admin/notes`) redirect cleanly to `/admin/feed?type=...`.

### 3. PDF-Only CV Page (`/[locale]/cv`)
- Visiting `/[locale]/cv` displays a clean page header with a direct `"Open / Download PDF"` link to `/resume.pdf` and an embedded PDF viewer (`<iframe src="/resume.pdf" />`) showing the uploaded resume.
- The duplicated HTML CV sections (Experience, Education, Honors, Certifications, Languages, Skills) are removed from `/[locale]/cv` so the PDF is the sole source of truth for the CV.

## Edge Cases
- **Pre-migration safety:** If `public.entries` has not yet been created in a Supabase instance, `repository.ts` falls back gracefully to local seed data without crashing public pages.
- **No CV PDF uploaded:** If `profile.cvPdfUrl` is null/empty, `/[locale]/cv` renders a clean localized empty-state box instead of a broken iframe.
- **Note slug validation:** Creating a `note` auto-generates a unique URL-safe `slug` from the English title if left blank; non-note types store `slug = null`.
- **Default `show_in_news`:** New `milestone`, `post`, `research`, `project`, `note`, `honor`, and `certification` entries default to `show_in_news = true` (user can uncheck for any non-milestone item to keep it off the News feed).
- **Trilingual fallback:** Blank `PT` or `ES` translations continue to fall back automatically to `EN`.
- **Own-domain asset proxy:** All uploaded entry images and `/resume.pdf` continue to be served via `/api/assets/*` and `/resume.pdf` (never exposing raw `*.supabase.co` URLs).
