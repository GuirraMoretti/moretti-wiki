# Story 16 — Acceptance Criteria

## Story
As the site owner, I want complete Schema.org `Person` JSON-LD structured data in the homepage `<head>` (with `name`, `alternateName`, `url`, `image`, `jobTitle`, `affiliation`, and comprehensive `sameAs` profile links editable from `/admin/profile`) and verified with zero errors in Google's Rich Results Test and the Schema.org Validator (Steps 2 & 3 of `docs/google-knowledge-panel-guide.md`).

## Normal Cases

### 1. `Person` JSON-LD in `<head>` (Step 2)
- The localized layout (`/[locale]`, for `en`, `pt`, `es`) outputs a server-rendered `<script type="application/ld+json">` tag directly inside `<head>` (present in initial SSR HTML, never client-injected).
- The `<head>` JSON-LD payload uses `@context: "https://schema.org"` (HTTPS) and emits a `Person` entity (`"@type": "Person"`) with all required Knowledge Panel identity properties:
  - `@id`: stable canonical entity URI (`${siteUrl}/#person`) so all locales resolve to the same person.
  - `name`: full name (`profile.fullName`, e.g., `"Guilherme Lima Moretti"`).
  - `alternateName`: short/commonly searched name(s) (e.g., `["Guilherme Moretti", "Gui Moretti"]`).
  - `url`: canonical site root URL (`${siteUrl}`).
  - `image`: absolute URL to the clear headshot (`${siteUrl}/api/headshot` when a headshot is configured, crawlable by bots).
  - `jobTitle`: concise role title (`profile.jobTitle`, default `"Product Ops"`, decoupled from the longer display headline).
  - `description`: plain-text localized bio with Markdown syntax (e.g., `**bold**`, links) stripped cleanly so raw asterisks never appear in structured data.
  - `affiliation`: structured `Organization` object(s) representing current active organization(s) only (default: `ABC Evo` — **excluding** `Universidade Federal do Ceará`, which belongs in `alumniOf`, and leaving `LIA` out for now).
  - `alumniOf`: past universities (`Universidade Federal do Ceará`, `Universidad de Cádiz`).
  - `knowsAbout`: concise list of core domain topics (default: `["Product Operations", "Multi-Agent Systems", "Product Analytics", "Human-Computer Interaction", "Applied AI Workflows"]`).
  - `sameAs`: deduplicated array of valid `https://` profile URLs across all configured platforms (LinkedIn, GitHub, Google Scholar, ORCID, X, Instagram, and any extra profile URLs).
  - **No `award` property:** Intentionally omitted to keep the `Person` entity clean, factual, and uninflated.
- On the homepage (`/[locale]/page.tsx`) **only**, a companion `ProfilePage` JSON-LD block links to the same person via `mainEntity: { "@id": "${siteUrl}/#person" }` (with `url`, `name`, `inLanguage`), ensuring subpages (`/projects`, `/research`, `/notes`, etc.) are never misclassified as `ProfilePage`.

### 2. Editable Identity & `sameAs` Fields in `/admin/profile`
- `/admin/profile` allows the site owner to view and update:
  - `Alternate Name(s)` (comma-separated or text input)
  - `Affiliation(s)` (company / school names)
  - Social & academic profile links for `sameAs`: LinkedIn, GitHub, Google Scholar, ORCID, X, Instagram (plus optional extra `sameAs` URLs).
- Saving changes in `/admin/profile` persists them to `site_profile` in Supabase and immediately reflects them in the rendered `<head>` JSON-LD on `/en`, `/pt`, and `/es` after revalidation.

### 3. Validation with Rich Results Test & Schema.org Validator (Step 3)
- Automated unit tests (`src/lib/seo.test.ts`) verify:
  - Valid JSON parsing and XSS-safe `<` escaping (`\u003c`).
  - Presence and correct types of `@context`, `@type: "Person"`, `@id`, `name`, `alternateName`, `url`, `image`, `jobTitle`, `affiliation`, and `sameAs`.
  - Every `sameAs` entry is a valid absolute HTTP(S) URL with no blanks or duplicates.
  - No `undefined`, `null`, or empty-string properties are emitted in the serialized JSON-LD.
- Manual validation checklist completed against the deployed (or rendered HTML) homepage:
  - **Schema.org Validator** (`https://validator.schema.org/`): **0 errors, 0 warnings** for `Person` / `ProfilePage`.
  - **Google Rich Results Test** (`https://search.google.com/test/rich-results`): **0 errors** (valid structured data detected for `ProfilePage` / `Person`).

## Edge Cases
- **Optional fields omitted cleanly:** If `headshotUrl`, `alternateName`, `affiliation`, or any individual `sameAs` link (e.g., X or Instagram) is empty/unset, that property or entry is omitted rather than emitting `""`, `null`, or `[]`.
- **URL normalization & deduplication:** Trailing whitespace is trimmed from `sameAs` URLs; invalid/non-HTTP(S) strings are ignored; duplicate URLs are deduplicated while preserving order.
- **XSS safety:** Special characters such as `</script>` in `fullName`, `alternateName`, `jobTitle`, or `affiliation` are safely escaped via `serializeJsonLd` (`\u003c`).
- **Supabase fallback resilience:** If new `site_profile` columns are not yet populated in the database, `mapProfileRow` gracefully falls back to `SEED_PROFILE` defaults so structured data never breaks in production.
- **No duplicate or mis-scoped JSON-LD:** Subpages (`/[locale]/projects`, `/[locale]/about`, etc.) emit only the `<head>` `Person` entity and never emit `ProfilePage`; the homepage emits one `Person` (in `<head>`) and one `ProfilePage` referencing `@id: "${siteUrl}/#person"`.
- **Production URL hygiene:** When validating externally (Step 3), `NEXT_PUBLIC_SITE_URL` must resolve to the live HTTPS domain (never `http://localhost:3000`).
- **Plain-text description:** Markdown bold/italic/link markers in `profile.bio` are stripped before populating `Person.description`.
