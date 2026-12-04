# Story 16 — Database Changes

## Schema Source of Truth: `supabase/schema.sql`

Updated `public.site_profile` in `supabase/schema.sql` with the Schema.org `Person` columns (`job_title`, `alternate_names`, `affiliations`, `knows_about`, `orcid_url`, `scholar_url`, `x_url`, `instagram_url`, `same_as_urls`).

> **Rule:** Incremental migration files are not committed in this public repo (`supabase/migrations/` is gitignored). Run the snippet below manually in Supabase SQL Editor if upgrading an existing live database.

```sql
alter table public.site_profile
  add column if not exists job_title text,
  add column if not exists alternate_names jsonb not null default '[]'::jsonb,
  add column if not exists affiliations jsonb not null default '[]'::jsonb,
  add column if not exists knows_about jsonb not null default '[]'::jsonb,
  add column if not exists orcid_url text,
  add column if not exists scholar_url text,
  add column if not exists x_url text,
  add column if not exists instagram_url text,
  add column if not exists same_as_urls jsonb not null default '[]'::jsonb;

-- Backfill initial defaults on the singleton row only if still empty/null
update public.site_profile
set
  job_title = coalesce(job_title, 'Product Ops'),
  alternate_names = case
    when jsonb_array_length(alternate_names) = 0
      then '["Guilherme Moretti", "Gui Moretti"]'::jsonb
    else alternate_names
  end,
  affiliations = case
    when jsonb_array_length(affiliations) = 0
      then '["ABC Evo"]'::jsonb
    else affiliations
  end,
  knows_about = case
    when jsonb_array_length(knows_about) = 0
      then '["Product Operations", "Multi-Agent Systems", "Product Analytics", "Human-Computer Interaction", "Applied AI Workflows"]'::jsonb
    else knows_about
  end,
  orcid_url = coalesce(orcid_url, 'https://orcid.org/0009-0008-5660-810X'),
  scholar_url = coalesce(scholar_url, 'https://scholar.google.com/citations?user=_ALgasEAAAAJ&hl=en')
where id = 'main';
```

## RLS & Grants
- No new tables are introduced; existing `site_profile` RLS policies (`anon` SELECT, `authenticated` / `public.is_admin()` full access) automatically cover the new columns.
