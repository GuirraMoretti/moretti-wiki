-- Story 11: Unified Feed Table (`public.entries`) + Idempotent Data Migration
-- Single source of truth for Milestones, Posts, Research, Projects, Notes, Honors, and Certifications.

-- 1. Create unified entries table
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

-- 2. Indexes
create index if not exists entries_type_published_order_idx
  on public.entries (type, published, display_order asc, date desc);

create index if not exists entries_news_feed_idx
  on public.entries (show_in_news, published, date desc, display_order asc);

create index if not exists entries_slug_idx
  on public.entries (slug)
  where slug is not null;

-- 3. Updated-at trigger (self-contained)
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_entries_updated_at on public.entries;
create trigger trg_entries_updated_at
  before update on public.entries
  for each row execute function public.set_updated_at();

-- 4. Row-Level Security & explicit role grants
alter table public.entries enable row level security;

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

grant select on public.entries to anon;
grant select, insert, update, delete on public.entries to authenticated;

-- 5. Defensive column checks on legacy tables (safe if prior optional migrations weren't run)
alter table if exists public.news add column if not exists category text not null default 'Update';
alter table if exists public.news add column if not exists featured boolean not null default false;
alter table if exists public.news add column if not exists image_url text;
alter table if exists public.honors add column if not exists image_url text;
alter table if exists public.publications add column if not exists image_url text;
alter table if exists public.projects add column if not exists image_url text;

-- 6. Idempotent data migration from legacy tables into public.entries
insert into public.entries (
  id, type, slug, date, year, title, summary, url, image_url,
  show_in_news, featured, display_order, published, metadata, created_at, updated_at
)
select
  n.id,
  'milestone',
  null,
  n.date,
  substring(n.date from '\d{4}'),
  n.title,
  n.summary,
  n.url,
  n.image_url,
  true,
  coalesce(n.featured, false),
  0,
  n.published,
  jsonb_build_object('category', coalesce(n.category, 'Update')),
  n.created_at,
  n.updated_at
from public.news n
on conflict (id) do nothing;

insert into public.entries (
  id, type, slug, date, year, title, summary, url, image_url,
  show_in_news, featured, display_order, published, metadata, created_at, updated_at
)
select
  p.id,
  'research',
  null,
  coalesce(substring(p.year from '\d{4}'), '2025') || '-01',
  p.year,
  p.title,
  p.summary,
  p.doi_or_url,
  p.image_url,
  false,
  false,
  p.display_order,
  p.published,
  jsonb_strip_nulls(jsonb_build_object(
    'venue', p.venue,
    'link_label', p.link_label,
    'badge', p.badge
  )),
  p.created_at,
  p.updated_at
from public.publications p
on conflict (id) do nothing;

insert into public.entries (
  id, type, slug, date, year, title, summary, url, image_url,
  show_in_news, featured, display_order, published, metadata, created_at, updated_at
)
select
  pr.id,
  'project',
  null,
  to_char(coalesce(pr.created_at, now()), 'YYYY-MM'),
  to_char(coalesce(pr.created_at, now()), 'YYYY'),
  pr.title,
  pr.summary,
  pr.url,
  pr.image_url,
  false,
  coalesce(pr.featured, false),
  pr.display_order,
  pr.published,
  jsonb_build_object(
    'category', pr.category,
    'tech_stack', to_jsonb(coalesce(pr.tech_stack, '{}'::text[]))
  ),
  pr.created_at,
  pr.updated_at
from public.projects pr
on conflict (id) do nothing;

insert into public.entries (
  id, type, slug, date, year, title, summary, url, image_url,
  show_in_news, featured, display_order, published, metadata, created_at, updated_at
)
select
  nt.id,
  'note',
  nt.slug,
  nt.date,
  substring(nt.date from '\d{4}'),
  nt.title,
  nt.excerpt,
  null,
  null,
  false,
  false,
  0,
  nt.published,
  jsonb_build_object(
    'topic', nt.topic,
    'body', nt.body
  ),
  nt.created_at,
  nt.updated_at
from public.notes nt
on conflict (id) do nothing;

insert into public.entries (
  id, type, slug, date, year, title, summary, url, image_url,
  show_in_news, featured, display_order, published, metadata, created_at, updated_at
)
select
  h.id,
  'honor',
  null,
  coalesce(substring(h.year from '\d{4}'), '2025') || '-01',
  h.year,
  h.title,
  h.note,
  h.url,
  h.image_url,
  false,
  false,
  h.display_order,
  h.published,
  '{}'::jsonb,
  h.created_at,
  h.updated_at
from public.honors h
on conflict (id) do nothing;

insert into public.entries (
  id, type, slug, date, year, title, summary, url, image_url,
  show_in_news, featured, display_order, published, metadata, created_at, updated_at
)
select
  c.id,
  'certification',
  null,
  coalesce(substring(c.year from '\d{4}'), '2025') || '-01',
  c.year,
  c.name,
  jsonb_build_object('en', c.issuer),
  null,
  null,
  false,
  false,
  c.display_order,
  c.published,
  jsonb_build_object('issuer', c.issuer),
  c.created_at,
  c.updated_at
from public.certifications c
on conflict (id) do nothing;
