# Story 4 — Acceptance Criteria

**Story:** As the site owner, I want all website content stored in Supabase PostgreSQL (with multilingual EN/PT/ES support) and seeded from my organized content inventory.

## Normal Case

1. **Supabase GitHub Integration Migrations:**
   - Ordered SQL migration files exist under `supabase/migrations/` creating all content tables, `admin_users`, `updated_at` triggers, Row-Level Security (RLS) policies, and the `site-assets` Storage bucket + policies.
   - An idempotent seed migration (and `supabase/seed.sql`) populates all tables with the organized trilingual (`EN / PT / ES`) content from `docs/content-inventory.md` without duplicating rows on re-run.
2. **Row-Level Security (RLS):**
   - RLS is enabled on every public content table and `admin_users`.
   - Public (`anon`) callers can only `SELECT` rows where `published = true` (plus singleton `site_profile`, `languages`, and `skill_groups`).
   - Only authenticated users whose email exists in `public.admin_users` can `SELECT` unpublished rows or `INSERT` / `UPDATE` / `DELETE` any content row or upload/delete files in `site-assets`.
3. **Live Supabase Content Repository:**
   - When `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are configured, `src/lib/content/repository.ts` queries Supabase PostgreSQL and maps rows to the existing TypeScript domain interfaces (`SiteProfile`, `HonorItem`, `NewsItem`, `PublicationItem`, `ProjectItem`, `ExperienceItem`, `EducationItem`, `CertificationItem`, `LanguageItem`, `SkillGroup`, `NoteItem`).
   - All existing public pages (`/`, `/about`, `/projects`, `/research`, `/news`, `/notes`, `/notes/[slug]`, `/cv`) continue to render identically without UI changes.
4. **Environment Template:**
   - `.env.example` documents the required Supabase environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`).

## Edge Cases

1. **Unconfigured environment (local dev / CI / build without secrets):** When Supabase env vars are missing, `isSupabaseConfigured()` returns `false` and `repository.ts` falls back cleanly to the local seed data so `npm test` and `npm run build` never crash.
2. **Database error handling:** If a Supabase query fails at runtime (e.g., network issue or table not migrated yet), the repository logs a concise warning and falls back gracefully rather than crashing the public site with an unhandled 500 error.
3. **Null / partial JSONB fields:** Row mappers handle missing `pt`/`es` keys or null optional columns (`url`, `badge`, `headshot_url`, `cv_pdf_url`) safely without throwing.
4. **Idempotent seed migration:** Re-running the seed SQL does not fail or create duplicate records (`ON CONFLICT DO NOTHING`).
