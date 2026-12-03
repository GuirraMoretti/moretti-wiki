# Story 3 — Design

## Content Layer Extensions (`src/lib/content/`)
Extend the Supabase-ready content layer so Story 4 can swap each getter directly to PostgreSQL queries:

- `src/lib/content/types.ts`:
  - Add `cvPdfUrl: string | null` and `extendedBio: LocalizedString` to `SiteProfile`.
  - Add `url?: string` to `HonorItem` so honors, news, publications, and projects all share the `matheus.wiki` clickable hyperlink model.
  - Add `ExperienceItem`: `id`, `role`, `organization`, `location`, `period`, `summary`, `highlights: LocalizedString[]`, `displayOrder`, `published`.
  - Add `EducationItem`: `id`, `degree`, `institution`, `period`, `details`, `displayOrder`, `published`.
  - Add `CertificationItem`: `id`, `name`, `issuer`, `year`, `displayOrder`, `published`.
  - Add `LanguageItem`: `id`, `name`, `level`, `displayOrder`.
  - Add `SkillGroup`: `id`, `category`, `items: string[]`, `displayOrder`.
  - Add `NoteItem`: `id`, `slug`, `date`, `topic`, `title`, `excerpt`, `body: LocalizedString` (markdown-style paragraphs split by `\n\n`), `published`.
- `src/lib/content/seed.ts`:
  - Add trilingual seed data for Experience, Education, Certifications, Languages, Skill Groups, additional non-featured Projects (e.g., Automatic Pix Diagnostics, Open-Source Knowledge & Ops Tooling), full News archive, and 3 starter Notes (Product Ops Maturity, Multi-Agent RAG in Production, PKM & Second Brain).
- `src/lib/content/repository.ts`:
  - Add `getAllProjects()`, `getExperiences()`, `getEducation()`, `getCertifications()`, `getLanguages()`, `getSkillGroups()`, `getNotes()`, and `getNoteBySlug(slug)`.

## Dictionary Additions (`src/lib/i18n/dictionaries.ts`)
- Add `pages` section labels for About, Projects (`allCategories`), Research, News, Notes (`backToNotes`, `emptyState`), and CV (`downloadPdf`, `printCv`, `experience`, `education`, `honors`, `certifications`, `languages`, `skills`).

## Page & Feature Components (`src/components/pages/`)
- `PageTitle.tsx`: Consistent sharp editorial page header (`h1` + optional subtitle + `border-b-2`).
- `ProjectsFilterGrid.tsx` (Client Component): Renders sharp category filter tabs (`All` + unique categories) and filters the project cards live.
- `CvPrintButton.tsx` (Client Component): Triggers `window.print()` when `cvPdfUrl` is null; otherwise renders a direct link to `cvPdfUrl`.
- Wire all 6 subpages + dynamic note route:
  - `src/app/[locale]/about/page.tsx`
  - `src/app/[locale]/projects/page.tsx`
  - `src/app/[locale]/research/page.tsx`
  - `src/app/[locale]/news/page.tsx`
  - `src/app/[locale]/notes/page.tsx`
  - `src/app/[locale]/notes/[slug]/page.tsx` (with `generateStaticParams` for seeded published slugs + `notFound()` for unknown/unpublished slugs)
  - `src/app/[locale]/cv/page.tsx`

## Testing Strategy
- Unit tests in `src/lib/content/repository.test.ts` for `getAllProjects`, `getExperiences`, `getNotes`, `getNoteBySlug` (published vs unpublished/missing).
- Component tests in `src/components/pages/Subpages.test.tsx`:
  - `ProjectsFilterGrid` filters projects by category and resets on `All`.
  - `CvPrintButton` renders download link when `cvPdfUrl` is set, and print button when null.
  - Note detail & empty-state rendering across `en`, `pt`, `es`.
