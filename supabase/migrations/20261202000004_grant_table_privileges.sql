-- Grant table-level privileges to anon and authenticated roles.
-- Row-Level Security (RLS) policies remain the enforcement boundary for row access.

grant usage on schema public to anon, authenticated;

grant select on all tables in schema public to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;

grant execute on function public.is_admin() to anon, authenticated;

alter default privileges in schema public
  grant select on tables to anon;

alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated;
