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
  research_intro jsonb not null default '{"en":""}'::jsonb,
  callout jsonb not null,
  email text not null,
  calendar_url text,
  headshot_url text,
  cv_pdf_url text,
  linkedin_url text not null,
  github_url text not null,
  orcid_url text,
  scholar_url text,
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
-- 6. Blog Engagement Tables (`blog_reactions`, `blog_comments`) & RPCs
-- ============================================================================

create table if not exists public.blog_reactions (
  id uuid primary key default gen_random_uuid(),
  entry_slug text not null check (char_length(trim(entry_slug)) between 1 and 200),
  voter_hash text not null check (char_length(trim(voter_hash)) between 16 and 128),
  created_at timestamptz not null default now(),
  unique (entry_slug, voter_hash)
);

create index if not exists idx_blog_reactions_slug
  on public.blog_reactions (entry_slug);

alter table public.blog_reactions enable row level security;

drop policy if exists "blog_reactions_admin_all" on public.blog_reactions;
create policy "blog_reactions_admin_all"
  on public.blog_reactions
  for all
  using (public.is_admin())
  with check (public.is_admin());

create table if not exists public.blog_comments (
  id uuid primary key default gen_random_uuid(),
  entry_slug text not null check (char_length(trim(entry_slug)) between 1 and 200),
  author_name text not null check (char_length(trim(author_name)) between 1 and 80),
  body text not null check (char_length(trim(body)) between 2 and 2000),
  status text not null default 'pending' check (status in ('approved', 'pending')),
  ip_hash text not null check (char_length(trim(ip_hash)) between 16 and 128),
  created_at timestamptz not null default now()
);

create index if not exists idx_blog_comments_slug_status_created
  on public.blog_comments (entry_slug, status, created_at asc);

create index if not exists idx_blog_comments_created_desc
  on public.blog_comments (created_at desc);

create index if not exists idx_blog_comments_ip_created
  on public.blog_comments (ip_hash, created_at desc);

alter table public.blog_comments enable row level security;

drop policy if exists "blog_comments_public_select" on public.blog_comments;
create policy "blog_comments_public_select"
  on public.blog_comments
  for select
  using (status = 'approved');

drop policy if exists "blog_comments_admin_all" on public.blog_comments;
create policy "blog_comments_admin_all"
  on public.blog_comments
  for all
  using (public.is_admin())
  with check (public.is_admin());

create or replace function public.get_blog_reactions_summary(
  p_entry_slug text,
  p_voter_hash text default null
)
returns table (
  thumbs_up_count bigint,
  liked boolean
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_slug text := trim(coalesce(p_entry_slug, ''));
  v_voter text := nullif(trim(coalesce(p_voter_hash, '')), '');
begin
  if v_slug = '' then
    return query select 0::bigint, false;
    return;
  end if;

  return query
  select
    (select count(*)::bigint from public.blog_reactions br where br.entry_slug = v_slug) as thumbs_up_count,
    (
      v_voter is not null
      and exists (
        select 1
        from public.blog_reactions br
        where br.entry_slug = v_slug
          and br.voter_hash = v_voter
      )
    ) as liked;
end;
$$;

create or replace function public.toggle_blog_reaction(
  p_entry_slug text,
  p_voter_hash text
)
returns table (
  thumbs_up_count bigint,
  liked boolean
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_slug text := trim(coalesce(p_entry_slug, ''));
  v_voter text := trim(coalesce(p_voter_hash, ''));
  v_article_exists boolean := false;
  v_liked boolean := false;
begin
  if v_slug = '' or char_length(v_slug) > 200 then
    raise exception 'article_not_found' using errcode = 'P0002';
  end if;

  if char_length(v_voter) < 16 or char_length(v_voter) > 128 then
    raise exception 'invalid_voter' using errcode = '22023';
  end if;

  select (
    exists (
      select 1 from public.entries e
      where e.slug = v_slug and e.type = 'note' and e.published = true
    )
    or exists (
      select 1 from public.notes n
      where n.slug = v_slug and n.published = true
    )
  ) into v_article_exists;

  if not v_article_exists then
    raise exception 'article_not_found' using errcode = 'P0002';
  end if;

  delete from public.blog_reactions
  where entry_slug = v_slug
    and voter_hash = v_voter;

  if found then
    v_liked := false;
  else
    insert into public.blog_reactions (entry_slug, voter_hash)
    values (v_slug, v_voter)
    on conflict (entry_slug, voter_hash) do nothing;
    v_liked := true;
  end if;

  return query
  select
    (select count(*)::bigint from public.blog_reactions br where br.entry_slug = v_slug) as thumbs_up_count,
    v_liked as liked;
end;
$$;

create or replace function public.submit_blog_comment(
  p_entry_slug text,
  p_author_name text,
  p_body text,
  p_ip_hash text
)
returns table (
  id uuid,
  entry_slug text,
  author_name text,
  body text,
  status text,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_slug text := trim(coalesce(p_entry_slug, ''));
  v_name text := trim(coalesce(p_author_name, ''));
  v_body text := trim(coalesce(p_body, ''));
  v_ip text := trim(coalesce(p_ip_hash, ''));
  v_article_exists boolean := false;
  v_ip_recent bigint := 0;
  v_global_recent bigint := 0;
  v_status text := 'pending';
begin
  if v_slug = '' or char_length(v_slug) > 200 then
    raise exception 'article_not_found' using errcode = 'P0002';
  end if;

  if char_length(v_name) < 1 or char_length(v_name) > 80 then
    raise exception 'invalid_author_name' using errcode = '22023';
  end if;

  if char_length(v_body) < 2 or char_length(v_body) > 2000 then
    raise exception 'invalid_comment_body' using errcode = '22023';
  end if;

  if char_length(v_ip) < 16 or char_length(v_ip) > 128 then
    raise exception 'invalid_ip_hash' using errcode = '22023';
  end if;

  select (
    exists (
      select 1 from public.entries e
      where e.slug = v_slug and e.type = 'note' and e.published = true
    )
    or exists (
      select 1 from public.notes n
      where n.slug = v_slug and n.published = true
    )
  ) into v_article_exists;

  if not v_article_exists then
    raise exception 'article_not_found' using errcode = 'P0002';
  end if;

  -- Serialize rate-limit accounting to prevent concurrent bursts bypassing the 3/hour cap.
  perform pg_advisory_xact_lock(hashtext('blog_comments_rate_limit'));

  select count(*) into v_ip_recent
  from public.blog_comments bc
  where bc.ip_hash = v_ip
    and bc.created_at >= now() - interval '1 hour';

  if v_ip_recent >= 5 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;

  select count(*) into v_global_recent
  from public.blog_comments bc
  where bc.created_at >= now() - interval '1 hour';

  v_status := case when v_global_recent < 3 then 'approved' else 'pending' end;

  return query
  insert into public.blog_comments (entry_slug, author_name, body, status, ip_hash)
  values (v_slug, v_name, v_body, v_status, v_ip)
  returning
    blog_comments.id,
    blog_comments.entry_slug,
    blog_comments.author_name,
    blog_comments.body,
    blog_comments.status,
    blog_comments.created_at;
end;
$$;

-- ============================================================================
-- 7. Storage Bucket (`site-assets`) & Policies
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
-- 8. Explicit Role Privileges (RLS remains the row-level enforcement boundary)
-- ============================================================================

grant usage on schema public to anon, authenticated;

grant select on all tables in schema public to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;

-- Tighten public engagement tables: never expose voter_hash or ip_hash to anon,
-- and force all anonymous writes through SECURITY DEFINER RPC functions.
revoke all on public.blog_reactions from anon;
revoke all on public.blog_comments from anon;
grant select (id, entry_slug, author_name, body, status, created_at)
  on public.blog_comments to anon;

grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.get_blog_reactions_summary(text, text) to anon, authenticated;
grant execute on function public.toggle_blog_reaction(text, text) to anon, authenticated;
grant execute on function public.submit_blog_comment(text, text, text, text) to anon, authenticated;

alter default privileges in schema public
  grant select on tables to anon;

alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated;
