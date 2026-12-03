# Story 4 — Design

## Dependencies
- Install `@supabase/supabase-js` and `@supabase/ssr`.

## Supabase Client & Config (`src/lib/supabase/`)
- `src/lib/supabase/env.ts`:
  - `getSupabaseEnv()` returning `{ url, anonKey } | null`
  - `isSupabaseConfigured(): boolean`
- `src/lib/supabase/server.ts`:
  - `createSupabaseServerClient()` using `@supabase/ssr` (`createServerClient` with Next.js `cookies()` for authenticated/dynamic contexts) and `createSupabasePublicClient()` (stateless `createClient` using anon key, safe inside `generateStaticParams` and static/ISR public reads where `cookies()` is unavailable).
- `src/lib/supabase/client.ts`:
  - `createSupabaseBrowserClient()` using `createBrowserClient` (ready for Stories 5–6 Admin Panel).
- `src/lib/supabase/mappers.ts`:
  - Pure mapper functions converting PostgreSQL `snake_case` rows into `src/lib/content/types.ts` domain objects (`mapProfileRow`, `mapHonorRow`, `mapNewsRow`, `mapPublicationRow`, `mapProjectRow`, `mapExperienceRow`, `mapEducationRow`, `mapCertificationRow`, `mapLanguageRow`, `mapSkillGroupRow`, `mapNoteRow`).

## Repository Wiring (`src/lib/content/repository.ts`)
- Each getter (`getSiteProfile`, `getHonors`, `getRecentNews`, `getPublications`, `getFeaturedProjects`, `getAllProjects`, `getExperiences`, `getEducation`, `getCertifications`, `getLanguages`, `getSkillGroups`, `getNotes`, `getNoteBySlug`) checks `isSupabaseConfigured()`:
  - If `true` (and no test override array was passed): queries Supabase via `createSupabasePublicClient()`, maps rows via `mappers.ts`, and falls back to seed data on query error.
  - If `false`: returns the local seed data directly.

## Supabase Project Files (for GitHub Integration)
- `supabase/config.toml` — Standard minimal Supabase project config.
- `supabase/migrations/20261202000001_initial_schema.sql` — Schema, triggers, RLS policies, and `site-assets` Storage bucket (defined in `tables.md`).
- `supabase/migrations/20261202000002_seed_content.sql` — Idempotent seed data (`ON CONFLICT DO NOTHING`) for `admin_users`, `site_profile`, and all content tables.
- `.env.example` — Documents `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

## Testing Strategy
- Unit tests in `src/lib/supabase/mappers.test.ts` covering all row mappers (normal rows, null optional fields, partial JSONB locales).
- Unit tests in `src/lib/supabase/env.test.ts` covering configured vs unconfigured environment detection.
- Existing repository and UI tests continue to pass cleanly without requiring live Supabase credentials.
