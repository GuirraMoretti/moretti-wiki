-- Story 5 refinement: Use Supabase Auth directly without a separate admin_users table.
-- Updating public.is_admin() automatically updates all table and storage RLS policies.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null;
$$;

drop table if exists public.admin_users cascade;
