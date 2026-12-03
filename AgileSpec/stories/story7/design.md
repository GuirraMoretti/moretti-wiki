# Story 7 — Design

## SEO & Site URL Helper (`src/lib/seo.ts`)
- `getSiteUrl(env?)`: Resolves canonical base URL in order: `NEXT_PUBLIC_SITE_URL` → `https://${VERCEL_URL}` → `http://localhost:3000` (strips trailing slash).
- `buildLocaleAlternates(segment, activeLocale)`: Returns `{ canonical, languages: { en, pt, es, "x-default" } }` for Next.js `Metadata.alternates`.
- `buildProfileJsonLd(profile, locale, siteUrl)`: Returns a typed Schema.org `ProfilePage` + `Person` JSON-LD object.
- `serializeJsonLd(data)`: `JSON.stringify(data).replace(/</g, "\\u003c")`.

## Metadata & JSON-LD Wiring
- `src/app/[locale]/layout.tsx`:
  - Sets `metadataBase: new URL(getSiteUrl())`, Open Graph, Twitter Card, and `alternates` (`en`/`pt`/`es`/`x-default`) using live `getSiteProfile()`.
  - Exports `revalidate = 60`.
- `src/app/[locale]/page.tsx`:
  - Renders `<script type="application/ld+json">` with `serializeJsonLd(buildProfileJsonLd(profile, locale, getSiteUrl()))`.

## Native Next.js SEO Routes
- `src/app/sitemap.ts`: Generates `MetadataRoute.Sitemap` across all 3 locales × 7 public routes + all published `getNotes()` slugs (excludes `/admin`).
- `src/app/robots.ts`: Generates `MetadataRoute.Robots` allowing `/`, disallowing `/admin/`, and referencing `${getSiteUrl()}/sitemap.xml`.

## Config & Docs
- Add `NEXT_PUBLIC_SITE_URL=https://your-domain.vercel.app` to `.env.example`.
- Add concise Vercel deployment steps to `README.md`.

## Testing Strategy
- Unit tests in `src/lib/seo.test.ts` covering `getSiteUrl` fallback precedence, `buildLocaleAlternates`, `buildProfileJsonLd`, and `serializeJsonLd` XSS escaping.
- Unit test for `sitemap()` and `robots()` verifying `/admin` exclusion and localized URLs.
