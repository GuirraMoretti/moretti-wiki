# Story 19 — Database / Table Changes

Following `AgileSpec/project/database.md` (Schema-Only Rule — no incremental migration files in `supabase/migrations/`):

## 1. Consolidated Schema Update (`supabase/schema.sql`)
Add nullable column `calendar_url text` to `public.site_profile`:

```sql
calendar_url text,
```

## 2. Live Database One-Off Statement (Run Once in Supabase SQL Editor)
```sql
alter table public.site_profile
  add column if not exists calendar_url text;

update public.site_profile
set calendar_url = 'https://calendar.app.google/2ze78X6m42MeNhSL9'
where id = 'main'
  and calendar_url is null;
```

## 3. Backward-Compatibility Fallback
- While `"calendar_url"` is absent from a database row (before the `ALTER TABLE` is run), `mapProfileRow()` falls back cleanly to `DEFAULT_CALENDAR_URL` so production never breaks.
- Once `"calendar_url"` exists on the row, clearing the field in `/admin/profile` saves `null`, allowing the site owner to hide the quick-chat badge whenever desired.
