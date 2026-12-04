-- Complete Supabase PostgreSQL Schema
-- Single source of truth for this public repository (no incremental migration files committed).
-- Safe to run idempotently on a fresh Supabase project.

create extension if not exists pgcrypto;

-- ============================================================================
-- 1. Helper Functions
-- ============================================================================

-- Admin authorization requires an authenticated Supabase user with app_metadata.role = 'admin'.
-- Grant admin role to your account once in Supabase SQL Editor:
--   update auth.users
--   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
--   where email = 'your-admin@example.com';
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null
    and coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin';
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================================
-- 2. Singleton Site Profile (`public.site_profile`)
-- ============================================================================

create table if not exists public.site_profile (
  id text primary key check (id = 'main'),
  full_name text not null,
  job_title text,
  alternate_names jsonb not null default '[]'::jsonb,
  affiliations jsonb not null default '[]'::jsonb,
  knows_about jsonb not null default '[]'::jsonb,
  headline jsonb not null,
  bio jsonb not null,
  extended_bio jsonb not null,
  callout jsonb not null,
  email text not null,
  headshot_url text,
  cv_pdf_url text,
  linkedin_url text not null,
  github_url text not null,
  orcid_url text,
  scholar_url text,
  x_url text,
  instagram_url text,
  same_as_urls jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.site_profile enable row level security;

drop trigger if exists trg_site_profile_updated_at on public.site_profile;
create trigger trg_site_profile_updated_at
  before update on public.site_profile
  for each row execute function public.set_updated_at();

drop policy if exists "site_profile_public_select" on public.site_profile;
create policy "site_profile_public_select"
  on public.site_profile
  for select
  using (true);

drop policy if exists "site_profile_admin_all" on public.site_profile;
create policy "site_profile_admin_all"
  on public.site_profile
  for all
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- 3. Unified Content Feed (`public.entries`)
-- ============================================================================

create table if not exists public.entries (
  id uuid primary key default gen_random_uuid(),
  type text not null check (
    type in ('milestone', 'post', 'research', 'project', 'note', 'honor', 'certification')
  ),
  slug text unique,
  date text not null,
  year text,
  title jsonb not null default '{"en":""}'::jsonb,
  summary jsonb not null default '{"en":""}'::jsonb,
  url text,
  image_url text,
  show_in_news boolean not null default true,
  featured boolean not null default false,
  display_order integer not null default 0,
  published boolean not null default true,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists entries_type_published_order_idx
  on public.entries (type, published, display_order asc, date desc);

create index if not exists entries_news_feed_idx
  on public.entries (show_in_news, published, date desc, display_order asc);

create index if not exists entries_slug_idx
  on public.entries (slug)
  where slug is not null;

alter table public.entries enable row level security;

drop trigger if exists trg_entries_updated_at on public.entries;
create trigger trg_entries_updated_at
  before update on public.entries
  for each row execute function public.set_updated_at();

drop policy if exists "entries_public_select" on public.entries;
create policy "entries_public_select"
  on public.entries
  for select
  using (published = true);

drop policy if exists "entries_admin_all" on public.entries;
create policy "entries_admin_all"
  on public.entries
  for all
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- 4. Resume / About Structured Tables
-- ============================================================================

create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  role jsonb not null,
  organization text not null,
  location jsonb not null,
  period jsonb not null,
  summary jsonb not null,
  highlights jsonb not null default '[]'::jsonb,
  display_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.experiences enable row level security;

drop trigger if exists trg_experiences_updated_at on public.experiences;
create trigger trg_experiences_updated_at
  before update on public.experiences
  for each row execute function public.set_updated_at();

drop policy if exists "experiences_public_select" on public.experiences;
create policy "experiences_public_select"
  on public.experiences
  for select
  using (published = true);

drop policy if exists "experiences_admin_all" on public.experiences;
create policy "experiences_admin_all"
  on public.experiences
  for all
  using (public.is_admin())
  with check (public.is_admin());

create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  degree jsonb not null,
  institution text not null,
  period text not null,
  details jsonb not null,
  display_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.education enable row level security;

drop trigger if exists trg_education_updated_at on public.education;
create trigger trg_education_updated_at
  before update on public.education
  for each row execute function public.set_updated_at();

drop policy if exists "education_public_select" on public.education;
create policy "education_public_select"
  on public.education
  for select
  using (published = true);

drop policy if exists "education_admin_all" on public.education;
create policy "education_admin_all"
  on public.education
  for all
  using (public.is_admin())
  with check (public.is_admin());

create table if not exists public.languages (
  id uuid primary key default gen_random_uuid(),
  name jsonb not null,
  level jsonb not null,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.languages enable row level security;

drop trigger if exists trg_languages_updated_at on public.languages;
create trigger trg_languages_updated_at
  before update on public.languages
  for each row execute function public.set_updated_at();

drop policy if exists "languages_public_select" on public.languages;
create policy "languages_public_select"
  on public.languages
  for select
  using (true);

drop policy if exists "languages_admin_all" on public.languages;
create policy "languages_admin_all"
  on public.languages
  for all
  using (public.is_admin())
  with check (public.is_admin());

create table if not exists public.skill_groups (
  id uuid primary key default gen_random_uuid(),
  category jsonb not null,
  items text[] not null default '{}',
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.skill_groups enable row level security;

drop trigger if exists trg_skill_groups_updated_at on public.skill_groups;
create trigger trg_skill_groups_updated_at
  before update on public.skill_groups
  for each row execute function public.set_updated_at();

drop policy if exists "skill_groups_public_select" on public.skill_groups;
create policy "skill_groups_public_select"
  on public.skill_groups
  for select
  using (true);

drop policy if exists "skill_groups_admin_all" on public.skill_groups;
create policy "skill_groups_admin_all"
  on public.skill_groups
  for all
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- 5. Legacy / Fallback Content Tables (retained for backwards compatibility)
-- ============================================================================

create table if not exists public.honors (
  id uuid primary key default gen_random_uuid(),
  title jsonb not null,
  note jsonb not null,
  year text not null,
  url text,
  image_url text,
  display_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.honors enable row level security;

drop trigger if exists trg_honors_updated_at on public.honors;
create trigger trg_honors_updated_at
  before update on public.honors
  for each row execute function public.set_updated_at();

drop policy if exists "honors_public_select" on public.honors;
create policy "honors_public_select"
  on public.honors
  for select
  using (published = true);

drop policy if exists "honors_admin_all" on public.honors;
create policy "honors_admin_all"
  on public.honors
  for all
  using (public.is_admin())
  with check (public.is_admin());

create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  date text not null,
  category text not null default 'Update',
  featured boolean not null default false,
  title jsonb not null,
  summary jsonb not null,
  url text,
  image_url text,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.news enable row level security;

drop trigger if exists trg_news_updated_at on public.news;
create trigger trg_news_updated_at
  before update on public.news
  for each row execute function public.set_updated_at();

drop policy if exists "news_public_select" on public.news;
create policy "news_public_select"
  on public.news
  for select
  using (published = true);

drop policy if exists "news_admin_all" on public.news;
create policy "news_admin_all"
  on public.news
  for all
  using (public.is_admin())
  with check (public.is_admin());

create table if not exists public.publications (
  id uuid primary key default gen_random_uuid(),
  venue text not null,
  year text not null,
  title jsonb not null,
  summary jsonb not null,
  doi_or_url text,
  link_label jsonb,
  badge jsonb,
  image_url text,
  display_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.publications enable row level security;

drop trigger if exists trg_publications_updated_at on public.publications;
create trigger trg_publications_updated_at
  before update on public.publications
  for each row execute function public.set_updated_at();

drop policy if exists "publications_public_select" on public.publications;
create policy "publications_public_select"
  on public.publications
  for select
  using (published = true);

drop policy if exists "publications_admin_all" on public.publications;
create policy "publications_admin_all"
  on public.publications
  for all
  using (public.is_admin())
  with check (public.is_admin());

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  category jsonb not null,
  title jsonb not null,
  summary jsonb not null,
  tech_stack text[] not null default '{}',
  url text,
  image_url text,
  featured boolean not null default false,
  display_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.projects enable row level security;

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

drop policy if exists "projects_public_select" on public.projects;
create policy "projects_public_select"
  on public.projects
  for select
  using (published = true);

drop policy if exists "projects_admin_all" on public.projects;
create policy "projects_admin_all"
  on public.projects
  for all
  using (public.is_admin())
  with check (public.is_admin());

create table if not exists public.certifications (
  id uuid primary key default gen_random_uuid(),
  name jsonb not null,
  issuer text not null,
  year text not null,
  display_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.certifications enable row level security;

drop trigger if exists trg_certifications_updated_at on public.certifications;
create trigger trg_certifications_updated_at
  before update on public.certifications
  for each row execute function public.set_updated_at();

drop policy if exists "certifications_public_select" on public.certifications;
create policy "certifications_public_select"
  on public.certifications
  for select
  using (published = true);

drop policy if exists "certifications_admin_all" on public.certifications;
create policy "certifications_admin_all"
  on public.certifications
  for all
  using (public.is_admin())
  with check (public.is_admin());

create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  date text not null,
  topic jsonb not null,
  title jsonb not null,
  excerpt jsonb not null,
  body jsonb not null,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.notes enable row level security;

drop trigger if exists trg_notes_updated_at on public.notes;
create trigger trg_notes_updated_at
  before update on public.notes
  for each row execute function public.set_updated_at();

drop policy if exists "notes_public_select" on public.notes;
create policy "notes_public_select"
  on public.notes
  for select
  using (published = true);

drop policy if exists "notes_admin_all" on public.notes;
create policy "notes_admin_all"
  on public.notes
  for all
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- 6. Storage Bucket (`site-assets`) & Policies
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'site-assets',
  'site-assets',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif', 'application/pdf']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Public buckets serve direct object URLs without needing a broad SELECT policy.
-- Removing public SELECT prevents anonymous clients from listing all files in the bucket.
drop policy if exists "site_assets_public_select" on storage.objects;
drop policy if exists "site_assets_admin_select" on storage.objects;
create policy "site_assets_admin_select"
  on storage.objects
  for select
  using (bucket_id = 'site-assets' and public.is_admin());

drop policy if exists "site_assets_admin_insert" on storage.objects;
create policy "site_assets_admin_insert"
  on storage.objects
  for insert
  with check (bucket_id = 'site-assets' and public.is_admin());

drop policy if exists "site_assets_admin_update" on storage.objects;
create policy "site_assets_admin_update"
  on storage.objects
  for update
  using (bucket_id = 'site-assets' and public.is_admin())
  with check (bucket_id = 'site-assets' and public.is_admin());

drop policy if exists "site_assets_admin_delete" on storage.objects;
create policy "site_assets_admin_delete"
  on storage.objects
  for delete
  using (bucket_id = 'site-assets' and public.is_admin());

-- ============================================================================
-- 7. Explicit Role Privileges (RLS remains the row-level enforcement boundary)
-- ============================================================================

grant usage on schema public to anon, authenticated;

grant select on all tables in schema public to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;

grant execute on function public.is_admin() to anon, authenticated;

alter default privileges in schema public
  grant select on tables to anon;

alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated;
