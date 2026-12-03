# Story 11 — Database & Schema (`tables.md`)

## New Table: `public.entries`
Migration file: `supabase/migrations/20261203000003_unified_entries.sql`

```sql
CREATE TABLE IF NOT EXISTS public.entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL CHECK (
    type IN ('milestone', 'post', 'research', 'project', 'note', 'honor', 'certification')
  ),
  slug text UNIQUE,
  date text NOT NULL,              -- Chronological YYYY-MM (used for News feed sorting)
  year text,                       -- Optional display year (e.g. '2026', '2023–2024')
  title jsonb NOT NULL DEFAULT '{"en":""}'::jsonb,
  summary jsonb NOT NULL DEFAULT '{"en":""}'::jsonb,
  url text,
  image_url text,
  show_in_news boolean NOT NULL DEFAULT true,
  featured boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
```

## Type-Specific `metadata` JSONB Contract
- **`milestone` / `post`**: `{ "category": "General" | "Career" | "Press" | "LinkedIn" | "Community" | string }`
- **`research`**: `{ "venue": string, "link_label": string }`
- **`project`**: `{ "badge": LocalizedString, "category": "product" | "ai" | "engineering" | "research", "tech_stack": string[] }`
- **`note`**: `{ "topic": LocalizedString, "body": LocalizedString }`
- **`honor`**: `{}` (uses `year`, `title`, `summary` as note, `url`, `image_url`)
- **`certification`**: `{ "issuer": string }` (uses `year`, `title` as name, `summary`, `url`, `image_url`)

## Indexes
- `entries_type_published_order_idx` on `(type, published, display_order ASC, date DESC)`
- `entries_news_feed_idx` on `(show_in_news, published, date DESC, display_order ASC)`
- `entries_slug_idx` on `(slug)` where `slug IS NOT NULL`

## Trigger, RLS & Privileges
- `BEFORE UPDATE` trigger calling `public.set_updated_at()`.
- `ALTER TABLE public.entries ENABLE ROW LEVEL SECURITY;`
- Policy `entries_public_select`: `FOR SELECT USING (published = true);`
- Policy `entries_admin_all`: `FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());`
- Explicit grants:
  - `GRANT SELECT ON public.entries TO anon;`
  - `GRANT SELECT, INSERT, UPDATE, DELETE ON public.entries TO authenticated;`

## Idempotent Data Migration from Legacy Tables
Within the same migration (inside a `DO $$ ... END $$` block):
1. Copies `public.news` → `type = 'milestone'` (`show_in_news = true`), defensively reading `category` and `featured` if those columns exist on `public.news`.
2. Copies `public.publications` → `type = 'research'` (`show_in_news = false` for seeded historical items so the News feed isn't flooded; new items default to `true`).
3. Copies `public.projects` → `type = 'project'` (`show_in_news = false` for seeded historical items).
4. Copies `public.notes` → `type = 'note'` (`show_in_news = false` for seeded historical items).
5. Copies `public.honors` → `type = 'honor'` (`show_in_news = false` for seeded historical items).
6. Copies `public.certifications` → `type = 'certification'` (`show_in_news = false` for seeded historical items).
7. Uses `ON CONFLICT (id) DO NOTHING` so re-running the migration is 100% safe.
8. Legacy tables remain untouched as read-only backup (no destructive `DROP TABLE`).
