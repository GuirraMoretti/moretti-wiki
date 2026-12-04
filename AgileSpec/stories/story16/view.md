# Story 16 — View Changes

## Public Pages
- No visible UI changes on public pages.
- The `<script type="application/ld+json">` tag moves into `<head>` in `src/app/[locale]/layout.tsx`.

## Admin Panel (`/admin/profile` — `ProfileEditorForm.tsx`)
Add a compact **"Structured Data & Profiles (`Person` JSON-LD)"** subsection inside the Identity card with:
- **Job Title (Schema.org)** text input (default: `Product Ops`)
- **Alternate Name(s)** text input (comma-separated, e.g., `Guilherme Moretti, Gui Moretti`)
- **Affiliation(s)** text input (comma-separated, e.g., `ABC Evo`)
- **Knows About (Topics)** text input (comma-separated, e.g., `Product Operations, Multi-Agent Systems, Product Analytics, Human-Computer Interaction, Applied AI Workflows`)
- **Google Scholar URL** (`type="url"`)
- **ORCID URL** (`type="url"`)
- **X (Twitter) URL** (`type="url"`)
- **Instagram URL** (`type="url"`)
- **Other `sameAs` Profile URLs** (optional newline-separated textarea for any extra verified profiles)
- Helper note linking to [Google Rich Results Test](https://search.google.com/test/rich-results) and [Schema.org Validator](https://validator.schema.org/) so the owner can re-verify after edits.
