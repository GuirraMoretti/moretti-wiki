# Story 4 — Tables & Database Schema

All schema changes live in `supabase/migrations/20261202000001_initial_schema.sql` and follow `AgileSpec/project/database.md`.

## Helper Function & Admin Allowlist

### `public.admin_users`
| Column | Type | Constraints |
| :--- | :--- | :--- |
| `email` | `text` | `PRIMARY KEY` |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

- Helper function `public.is_admin() RETURNS boolean` (`SECURITY DEFINER`, `STABLE`): checks whether `auth.jwt() ->> 'email'` exists in `public.admin_users`.
- Trigger function `public.set_updated_at()`: sets `NEW.updated_at = now()` on `BEFORE UPDATE`.

## Content Tables

### `public.site_profile` (singleton, `id = 'main'`)
| Column | Type | Constraints |
| :--- | :--- | :--- |
| `id` | `text` | `PRIMARY KEY CHECK (id = 'main')` |
| `full_name` | `text` | `NOT NULL` |
| `headline` | `jsonb` | `NOT NULL` (`{"en": "...", "pt": "...", "es": "..."}`) |
| `bio` | `jsonb` | `NOT NULL` |
| `extended_bio` | `jsonb` | `NOT NULL` |
| `callout` | `jsonb` | `NOT NULL` |
| `email` | `text` | `NOT NULL` |
| `headshot_url` | `text` | nullable |
| `cv_pdf_url` | `text` | nullable |
| `linkedin_url` | `text` | `NOT NULL` |
| `github_url` | `text` | `NOT NULL` |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

### `public.honors`
| Column | Type | Constraints |
| :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY DEFAULT gen_random_uuid()` |
| `title` | `jsonb` | `NOT NULL` |
| `note` | `jsonb` | `NOT NULL` |
| `year` | `text` | `NOT NULL` |
| `url` | `text` | nullable |
| `display_order` | `integer` | `NOT NULL DEFAULT 0` |
| `published` | `boolean` | `NOT NULL DEFAULT true` |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

### `public.news`
| Column | Type | Constraints |
| :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY DEFAULT gen_random_uuid()` |
| `date` | `text` | `NOT NULL` (`YYYY-MM`) |
| `title` | `jsonb` | `NOT NULL` |
| `summary` | `jsonb` | `NOT NULL` |
| `url` | `text` | nullable |
| `published` | `boolean` | `NOT NULL DEFAULT true` |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

### `public.publications`
| Column | Type | Constraints |
| :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY DEFAULT gen_random_uuid()` |
| `venue` | `text` | `NOT NULL` |
| `year` | `text` | `NOT NULL` |
| `title` | `jsonb` | `NOT NULL` |
| `summary` | `jsonb` | `NOT NULL` |
| `doi_or_url` | `text` | nullable |
| `link_label` | `jsonb` | nullable |
| `badge` | `jsonb` | nullable |
| `display_order` | `integer` | `NOT NULL DEFAULT 0` |
| `published` | `boolean` | `NOT NULL DEFAULT true` |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

### `public.projects`
| Column | Type | Constraints |
| :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY DEFAULT gen_random_uuid()` |
| `category` | `jsonb` | `NOT NULL` |
| `title` | `jsonb` | `NOT NULL` |
| `summary` | `jsonb` | `NOT NULL` |
| `tech_stack` | `text[]` | `NOT NULL DEFAULT '{}'` |
| `url` | `text` | nullable |
| `featured` | `boolean` | `NOT NULL DEFAULT false` |
| `display_order` | `integer` | `NOT NULL DEFAULT 0` |
| `published` | `boolean` | `NOT NULL DEFAULT true` |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

### `public.experiences`
| Column | Type | Constraints |
| :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY DEFAULT gen_random_uuid()` |
| `role` | `jsonb` | `NOT NULL` |
| `organization` | `text` | `NOT NULL` |
| `location` | `jsonb` | `NOT NULL` |
| `period` | `jsonb` | `NOT NULL` |
| `summary` | `jsonb` | `NOT NULL` |
| `highlights` | `jsonb` | `NOT NULL DEFAULT '[]'` (array of `LocalizedString`) |
| `display_order` | `integer` | `NOT NULL DEFAULT 0` |
| `published` | `boolean` | `NOT NULL DEFAULT true` |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

### `public.education`
| Column | Type | Constraints |
| :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY DEFAULT gen_random_uuid()` |
| `degree` | `jsonb` | `NOT NULL` |
| `institution` | `text` | `NOT NULL` |
| `period` | `text` | `NOT NULL` |
| `details` | `jsonb` | `NOT NULL` |
| `display_order` | `integer` | `NOT NULL DEFAULT 0` |
| `published` | `boolean` | `NOT NULL DEFAULT true` |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

### `public.certifications`
| Column | Type | Constraints |
| :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY DEFAULT gen_random_uuid()` |
| `name` | `jsonb` | `NOT NULL` |
| `issuer` | `text` | `NOT NULL` |
| `year` | `text` | `NOT NULL` |
| `display_order` | `integer` | `NOT NULL DEFAULT 0` |
| `published` | `boolean` | `NOT NULL DEFAULT true` |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

### `public.languages` & `public.skill_groups`
- `languages`: `id uuid PK`, `name jsonb NOT NULL`, `level jsonb NOT NULL`, `display_order integer NOT NULL DEFAULT 0`, timestamps.
- `skill_groups`: `id uuid PK`, `category jsonb NOT NULL`, `items text[] NOT NULL DEFAULT '{}'`, `display_order integer NOT NULL DEFAULT 0`, timestamps.

### `public.notes`
| Column | Type | Constraints |
| :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY DEFAULT gen_random_uuid()` |
| `slug` | `text` | `NOT NULL UNIQUE` |
| `date` | `text` | `NOT NULL` (`YYYY-MM`) |
| `topic` | `jsonb` | `NOT NULL` |
| `title` | `jsonb` | `NOT NULL` |
| `excerpt` | `jsonb` | `NOT NULL` |
| `body` | `jsonb` | `NOT NULL` |
| `published` | `boolean` | `NOT NULL DEFAULT true` |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

## Row-Level Security & Storage
- **RLS enabled on all tables above.**
- Public `SELECT` policy: `published = true` (or `true` for `site_profile`, `languages`, `skill_groups`).
- Admin `ALL` policy: `public.is_admin()`.
- `admin_users`: `SELECT` allowed only for `public.is_admin()`.
- **Storage bucket:** `site-assets` (`public = true`), public `SELECT`, admin-only `INSERT` / `UPDATE` / `DELETE` on `storage.objects`.
