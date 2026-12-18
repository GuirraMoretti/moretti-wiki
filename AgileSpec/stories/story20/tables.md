# Story 20 — Database / Table Changes

Following `AgileSpec/project/database.md` (Schema-Only Rule — no incremental migration files in `supabase/migrations/`):

## 1. Consolidated Schema Updates (`supabase/schema.sql`)
Add two tables + RLS policies + three `SECURITY DEFINER` RPC functions:
- **`public.blog_reactions`:**
  - `id uuid primary key default gen_random_uuid()`
  - `entry_slug text not null`
  - `voter_hash text not null`
  - `created_at timestamptz not null default now()`
  - `unique (entry_slug, voter_hash)`
  - RLS enabled: admin `ALL` via `public.is_admin()`; NO direct `anon` SELECT/INSERT/UPDATE/DELETE (public reads/writes go through RPCs so `voter_hash` is never exposed).
- **`public.blog_comments`:**
  - `id uuid primary key default gen_random_uuid()`
  - `entry_slug text not null`
  - `author_name text not null check (char_length(trim(author_name)) between 1 and 80)`
  - `body text not null check (char_length(trim(body)) between 2 and 2000)`
  - `status text not null default 'pending' check (status in ('approved', 'pending'))`
  - `ip_hash text not null`
  - `created_at timestamptz not null default now()`
  - Indexes on `(entry_slug, status, created_at asc)` and `(created_at desc)` and `(ip_hash, created_at desc)`.
  - RLS enabled:
    - Public (`anon`): `SELECT` only rows where `status = 'approved'` (and API selects only `id, entry_slug, author_name, body, created_at` — never `ip_hash`).
    - Admin (`public.is_admin()`): full `ALL` (`SELECT`, `INSERT`, `UPDATE`, `DELETE`).
    - Direct `INSERT`/`UPDATE`/`DELETE` revoked from `anon`.
- **RPC Functions (`security definer`, `set search_path = public`):**
  - `public.get_blog_reactions_summary(p_entry_slug text, p_voter_hash text default null)`
  - `public.toggle_blog_reaction(p_entry_slug text, p_voter_hash text)`
  - `public.submit_blog_comment(p_entry_slug text, p_author_name text, p_body text, p_ip_hash text)` — enforces published article check, per-IP flood limit (`>= 5` in 1h -> raises `'rate_limited'`), and global **3 comments/hour auto-approval** (`< 3` in last 1h -> `'approved'`, else `'pending'`).

## 2. Live Database One-Off Statement (Run Once in Supabase SQL Editor)
Exact idempotent SQL block will be provided in `supabase/schema.sql` (Section 13: Blog Reactions & Comments) and included in Phase 2 manual validation instructions.
