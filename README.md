# moretti-wiki

Personal website, research & projects hub, and multilingual admin CMS for **Guilherme Lima Moretti** (*Product Ops / AI Builder + Research*), inspired by [matheus.wiki](https://matheus.wiki/) and built using the [AgileSpec](https://github.com/mtov/AgileSpec) spec-driven agile workflow.

## Stack
- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript
- **Styling:** Tailwind CSS v4 (light-only, sharp minimalist editorial design)
- **Internationalization:** English (`en`), Portuguese (`pt`), and Spanish (`es`) with automatic EN fallback
- **Backend & Storage:** Supabase (PostgreSQL + RLS + Supabase Auth + `site-assets` Storage)
- **Testing:** Vitest + React Testing Library
- **Hosting:** Vercel

## AgileSpec Workflow
Project-level and story-level specifications live alongside the code in [`AgileSpec/`](./AgileSpec/):
- `AgileSpec/project/` — Living project specs (`backlog.md`, `definition-of-done.md`, `architecture.md`, `ui.md`, `database.md`)
- `AgileSpec/stories/storyN/` — Per-story `acceptance.md`, `design.md`, `view.md`, and `tables.md`

## Local Development
1. Copy `.env.example` to `.env.local` and fill in your Supabase keys.
2. Apply SQL migrations in `supabase/migrations/` in order.
3. Run:
```bash
npm install
npm run dev
```

## Deploying to Vercel
1. Import `GuirraMoretti/moretti-wiki` in Vercel.
2. Add Environment Variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL` (your production URL, e.g., `https://moretti-wiki.vercel.app`)
3. Deploy — Vercel automatically builds and serves public ISR pages, `/sitemap.xml`, `/robots.txt`, and the protected `/admin` panel.

## Verification
```bash
npm test && npm run typecheck && npm run lint && npm run build
```
