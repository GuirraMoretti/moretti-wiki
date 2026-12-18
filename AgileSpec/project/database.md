# Database Guidelines

## Persistence Strategy
- **Engine:** Supabase PostgreSQL.
- **Schema-Only Rule (No Migrations in Repo):** Because this is a public repository, **do NOT create or commit incremental migration files under `supabase/migrations/`** (ignored in `.gitignore`).
  - Maintain the entire current database schema in a single consolidated, idempotent file: **`supabase/schema.sql`** (tables, indexes, functions, triggers, RLS policies, storage bucket policies, and role grants).
  - Whenever a story requires schema changes, update `supabase/schema.sql` directly and document any one-off `ALTER TABLE` statement needed for an existing live database in the story's `tables.md` (to be executed manually in Supabase SQL Editor).
- **Access Control:** Row-Level Security (RLS) enabled on every content table, paired with explicit table-level `GRANT`s (`SELECT` to `anon`; `SELECT, INSERT, UPDATE, DELETE` to `authenticated`, plus `ALTER DEFAULT PRIVILEGES`).
  - Admin authorization relies purely on Supabase Authentication (`public.is_admin()` requires `auth.uid() is not null` and `auth.jwt() -> 'app_metadata' ->> 'role' = 'admin'`, with public sign-ups disabled in Supabase — no separate `admin_users` table).
  - Public (`anon`) role: `SELECT` only on rows where `published = true` (plus singleton `site_profile`, `languages`, `skill_groups`, and `blog_comments` rows where `status = 'approved'`). Direct `INSERT`/`UPDATE`/`DELETE` is revoked from `anon`; public write interactions (such as `blog_reactions` toggles and `blog_comments` submissions) execute exclusively through `SECURITY DEFINER` (`set search_path = public`) RPC functions that enforce published-article checks, input constraints, per-IP flood caps, and automatic moderation thresholds (e.g., first 3 site-wide comments/hour auto-approved, 4th+ queued as `pending`) at the database layer.
  - Privacy rule for public engagement tables: visitor IPs and anonymous voter cookie IDs are salted and SHA-256 hashed server-side before hitting PostgreSQL (`ip_hash`, `voter_hash`) and are never selected or returned in public API responses or RLS-readable `blog_reactions` queries.
  - Authenticated admin user (`public.is_admin()`): full `SELECT`, `INSERT`, `UPDATE`, `DELETE` across all tables and `site-assets` Storage objects.
- **Seed Idempotency:** Seed migrations use deterministic UUIDs with `ON CONFLICT DO NOTHING` so re-runs are always safe.

## Multilingual Content Convention (`en`, `pt`, `es`)
- Translatable text fields use structured JSONB maps (`{"en": "...", "pt": "...", "es": "..."}`) so a single row represents one logical item across all three languages without duplicating structural metadata (dates, links, images, order, published flag).
- Fallback rule: if a requested locale (`pt` or `es`) is empty for a field, gracefully fall back to `en`.

## Data Integrity & Lifecycle Conventions
- Every content table uses `uuid` primary keys (`gen_random_uuid()`), `created_at`, and `updated_at` timestamps.
- Ordering uses an explicit integer `display_order` or chronological `date` field depending on the entity.
- Media assets (headshot, card thumbnails, CV PDF) are stored in a public-read, admin-write Supabase Storage bucket (`site-assets`), with only their storage paths/URLs referenced in PostgreSQL and served publicly via `/resume.pdf`, `/api/headshot`, and `/api/assets/[...path]`.
- Optional nullable profile URLs (such as `site_profile.calendar_url`) follow a backward-compatible fallback convention in mappers: absent columns fall back to safe defaults until a live `ALTER TABLE` is applied, while explicit `null` values stored via `/admin/profile` intentionally hide the corresponding public CTA.
- Optional `image_url` columns exist on `honors`, `news`, `publications`, and `projects`, and `news` includes `category` + `featured` columns (migrations `20261203000001` and `20261203000002`). Unified `public.entries` stores type-specific and rich media attributes inside its `metadata` JSONB column (`thumbnailFrame`, `galleryImages`, `relatedLinks`, `body`, `topic`, `venue`, `techStack`, etc.).
- Detailed table schemas and SQL migrations will be specified in story-level `tables.md` files (starting in Story 4) and consolidated here as global conventions evolve.
