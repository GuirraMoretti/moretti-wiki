# Story 2 — Design

## Content Layer (`src/lib/content/`)
Create a typed, Supabase-ready content module seeded from `docs/content-inventory.md` so Story 4 can swap the backing store to PostgreSQL without changing UI components:

- `src/lib/content/types.ts`:
  - `LocalizedString = Partial<Record<Locale, string>> & { en: string }`
  - `SiteProfile`: `fullName`, `headline`, `bio`, `callout`, `email`, `headshotUrl`, `linkedinUrl`, `githubUrl`
  - `HonorItem`: `id`, `title`, `note`, `year`, `displayOrder`, `published`
  - `NewsItem`: `id`, `date`, `title`, `summary`, `url?`, `published`
  - `PublicationItem`: `id`, `venue`, `year`, `title`, `summary`, `doiOrUrl?`, `badge?`, `displayOrder`, `published`
  - `ProjectItem`: `id`, `category`, `title`, `summary`, `techStack: string[]`, `url?`, `featured: boolean`, `displayOrder`, `published`
- `src/lib/content/seed.ts`:
  - Complete trilingual (`en`, `pt`, `es`) content derived from `docs/content-inventory.md` (no private data).
- `src/lib/content/repository.ts`:
  - Clean async read functions (`getSiteProfile()`, `getHonors()`, `getRecentNews(limit?)`, `getPublications()`, `getFeaturedProjects()`) filtering `published === true` and sorting by `displayOrder` / reverse `date`.

## Dictionary Additions (`src/lib/i18n/dictionaries.ts`)
- Add `landing` section labels (`moreAboutMe`, `viewAll`, `selectHonors`, `recentNews`, `recentResearch`, `featuredProjects`, `readMore`, `viewPaper`, `viewRepo`) for `en`, `pt`, `es`.

## Reusable Landing Components (`src/components/landing/`)
- `SectionHeader.tsx`: Shared `matheus.wiki`-style section heading with `2px` hairline bottom border and optional right-aligned `View all` link.
- `LandingIntro.tsx`: Headshot (or sharp `GM` monogram fallback), bio paragraph with inline `"More about me"` link, and tinted `#e6f4f1` availability callout box.
- `HonorsList.tsx`: Compact rows with subtle left accent/icon, bold title, concise note, and right-aligned year.
- `NewsList.tsx`: Clean vertical stack of sharp-bordered news cards with date, title, and summary.
- `ResearchList.tsx`: Clean vertical stack of sharp-bordered publication cards with venue/year metadata, title, summary, and external paper/DOI link.
- `ProjectsList.tsx`: Clean grid/stack of sharp-bordered project cards with category label, title, impact summary, compact tech stack tags, and optional repo link.

## Page Wiring
- Replace the placeholder in `src/app/[locale]/page.tsx` with the Server Component landing page fetching data via `src/lib/content/repository.ts` and rendering each section (omitting any section whose list is empty).

## Testing Strategy
- Unit tests for `src/lib/content/repository.ts` (filtering `published`, sorting, `limit` slicing).
- Component tests for `LandingIntro`, `HonorsList`, `NewsList`, `ResearchList`, `ProjectsList`, and the assembled landing view:
  - Renders bio, callout, honors, news, research, and featured projects in `en`, `pt`, `es`.
  - Falls back to `GM` monogram when `headshotUrl` is absent.
  - Omits empty sections cleanly.
  - External links include `target="_blank"` and `rel="noopener noreferrer"`.
