# Story 7 — Acceptance Criteria

**Story:** As a visitor and search engine, I want fast page loads, proper Open Graph / JSON-LD ProfilePage metadata, sitemap, and Vercel-ready deployment configuration.

## Normal Case

1. **Canonical & Open Graph / Twitter Metadata:**
   - Every `/[locale]` layout and public page sets clean `<title>`, `<meta name="description">`, `alternates` (`canonical` + `hreflang` for `en`, `pt`, `es`), Open Graph (`og:title`, `og:description`, `og:type`, `og:url`, `og:locale`), and Twitter card metadata driven by `getSiteProfile()` and `NEXT_PUBLIC_SITE_URL`.
2. **JSON-LD `ProfilePage` Schema (inspired by `matheus.wiki`):**
   - The landing page (`/[locale]`) embeds a valid `<script type="application/ld+json">` `ProfilePage` + `Person` schema with name, jobTitle/headline, url, sameAs (`LinkedIn`, `GitHub`), and email/alumniOf details.
3. **Dynamic `sitemap.xml` & `robots.txt`:**
   - `/sitemap.xml` dynamically lists all localized public routes (`/en`, `/pt`, `/es` × all 7 sections + all published `/notes/[slug]` pages) using `NEXT_PUBLIC_SITE_URL`.
   - `/robots.txt` allows public crawling, disallows `/admin`, and points to `/sitemap.xml`.
4. **Dynamic Public Freshness on Vercel:**
   - Public pages use ISR (`export const revalidate = 60;`) in addition to on-demand `revalidatePath("/", "layout")` from `/admin`, ensuring fast edge caching on Vercel while reflecting database changes reliably.
5. **Deployment Documentation:**
   - `.env.example` includes `NEXT_PUBLIC_SITE_URL`.
   - `README.md` includes a concise Vercel deployment checklist.

## Edge Cases

1. **Missing `NEXT_PUBLIC_SITE_URL`:** Gracefully falls back to `VERCEL_URL` (with `https://`) or `http://localhost:3000` so builds and local dev never throw `Invalid URL` errors.
2. **Admin routes excluded from SEO:** `/admin` and `/admin/*` never appear in `/sitemap.xml` and are explicitly disallowed in `/robots.txt`.
3. **XSS-safe JSON-LD serialization:** JSON-LD output escapes `<` as `\u003c` so user-edited profile text can never break out of `<script>`.
