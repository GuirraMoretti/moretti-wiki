# Story 16 — Design

Reference: `docs/google-knowledge-panel-guide.md` (Steps 2 & 3).

## 1. Structured Data Builders (`src/lib/seo.ts`)
- Add a `stripMarkdown(text: string): string` helper to remove `**bold**`, `*italic*`, `` `code` ``, and `[label](url)` syntax before emitting plain-text `description` in JSON-LD.
- Split structured data cleanly into two composable builders linked by `@id`:
  1. **`buildPersonJsonLd(profile, locale, siteUrl)`** — top-level `@type: "Person"` emitted in `<head>`:
     - `@context`: `"https://schema.org"`
     - `@type`: `"Person"`
     - `@id`: `${siteUrl}/#person`
     - `name`: `profile.fullName`
     - `alternateName`: omitted if empty; single string if 1 value, array of strings if multiple (default seed: `["Guilherme Moretti", "Gui Moretti"]`)
     - `url`: `siteUrl` (canonical domain root)
     - `image`: `${siteUrl}/api/headshot` (when `profile.headshotUrl` is present)
     - `jobTitle`: `profile.jobTitle` (default seed: `"Product Ops"`)
     - `description`: `stripMarkdown(resolveLocalizedText(profile.bio, locale))`
     - `email`: `mailto:${profile.email}` (when present)
     - `affiliation`: array of `{ "@type": "Organization", name }` built from `profile.affiliations` (default seed: `["ABC Evo"]` — UFC is kept in `alumniOf`, LIA left out for now), omitted if empty
     - `alumniOf`: retained `CollegeOrUniversity` entries (`Universidade Federal do Ceará`, `Universidad de Cádiz`)
     - `knowsAbout`: array of topic strings built from `profile.knowsAbout` (default seed: `["Product Operations", "Multi-Agent Systems", "Product Analytics", "Human-Computer Interaction", "Applied AI Workflows"]`), omitted if empty
     - `sameAs`: deduplicated, validated `https://` URLs collected from `[linkedinUrl, githubUrl, scholarUrl, orcidUrl, xUrl, instagramUrl, ...extraSameAsUrls]`
     - `award`: intentionally **not** emitted
  2. **`buildProfileJsonLd(profile, locale, siteUrl)`** — homepage-only `@type: "ProfilePage"`:
     - `@context`: `"https://schema.org"`
     - `@type`: `"ProfilePage"`
     - `@id`: `${siteUrl}/${locale}#profilepage`
     - `url`: `${siteUrl}/${locale}`
     - `name`: `${profile.fullName} — ${resolveLocalizedText(profile.headline, locale)}`
     - `inLanguage`: `locale`
     - `mainEntity`: `{ "@id": "${siteUrl}/#person" }`
- Separating `Person` (in `<head>` via `layout.tsx`) and `ProfilePage` (homepage-only via `page.tsx`, linked by `@id`) satisfies both:
  - Matheus's Step 2 (`Person` JSON-LD directly in `<head>`),
  - Google's ProfilePage Rich Results Test (merges `@id` references on the homepage without misclassifying subpages as `ProfilePage`), and
  - Schema.org v29.4 Validator (active non-deprecated types only, 0 errors).

## 2. Placing `Person` JSON-LD in `<head>`
- Render `<script type="application/ld+json">` with `buildPersonJsonLd(...)` inside `<head>` in `src/app/[locale]/layout.tsx` (SSR in initial HTML, compliant with Google's Dec 2025 JS SEO guidance).
- Keep `<script type="application/ld+json">` with `buildProfileJsonLd(...)` (referencing `@id: "${siteUrl}/#person"`) in `src/app/[locale]/page.tsx` so only the homepage declares `ProfilePage`.

## 3. Content Types, Seed & Mappers
- `src/lib/content/types.ts`: Extend `SiteProfile` with optional fields:
  - `jobTitle?: string`
  - `alternateNames?: string[]`
  - `affiliations?: string[]`
  - `knowsAbout?: string[]`
  - `xUrl?: string`
  - `instagramUrl?: string`
  - `sameAsUrls?: string[]` (for any additional verified profiles)
- `src/lib/content/seed.ts`: Populate `SEED_PROFILE` defaults for `jobTitle` (`"Product Ops"`), `alternateNames`, `affiliations` (`["ABC Evo"]`), and `knowsAbout`.
- `src/lib/supabase/mappers.ts`: Update `mapProfileRow` to read the new columns from `site_profile` with safe fallback to `SEED_PROFILE` defaults when null/absent.

## 4. Admin Profile Integration
- Update `src/components/admin/ProfileEditorForm.tsx` and the `updateProfileAction` server action in `src/app/admin/(protected)/crud-actions.ts` to parse, validate, and persist the new `Person` structured-data fields (`job_title`, `alternate_names`, `affiliations`, `knows_about`, `orcid_url`, `scholar_url`, `x_url`, `instagram_url`, `same_as_urls`).

## 5. Validation & Testing Strategy (Step 3)
- **Automated (`src/lib/seo.test.ts`):**
  - Assert `@graph` contains both `Person` and `ProfilePage` linked via `@id`.
  - Assert all required `Person` properties (`name`, `alternateName`, `url`, `image`, `jobTitle`, `affiliation`, `sameAs`) are present and properly formatted.
  - Assert optional/empty fields are omitted, URLs are normalized and deduplicated, and `<` is escaped.
- **Manual external validation (part of Story 16 DoD):**
  - Paste rendered homepage HTML (or live URL after deploy) into:
    1. [Schema.org Validator](https://validator.schema.org/) — confirm 0 errors.
    2. [Google Rich Results Test](https://search.google.com/test/rich-results) — confirm 0 errors.
- **Verification gate:** `npm test && npm run typecheck && npm run lint && npm run build`.
