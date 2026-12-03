# moretti-wiki

Personal website, research & projects hub, and admin CMS for **Guilherme Lima Moretti** (*Product Ops / AI Builder + Research*), inspired by [matheus.wiki](https://matheus.wiki/) and built using the [AgileSpec](https://github.com/mtov/AgileSpec) spec-driven agile workflow.

## Stack
- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript
- **Styling:** Tailwind CSS v4 (light-only, sharp minimalist editorial design)
- **Internationalization:** English (`en`), Portuguese (`pt`), and Spanish (`es`) with automatic EN fallback
- **Backend & Storage:** Supabase (PostgreSQL + RLS + Auth + Storage via GitHub Integration)
- **Testing:** Vitest + React Testing Library
- **Hosting:** Vercel

## AgileSpec Workflow
Project-level and story-level specifications live alongside the code in [`AgileSpec/`](./AgileSpec/):
- `AgileSpec/project/` — Living project specs (`backlog.md`, `definition-of-done.md`, `architecture.md`, `ui.md`, `database.md`)
- `AgileSpec/stories/storyN/` — Per-story `acceptance.md`, `design.md`, `view.md`, and `tables.md`

## Local Development
```bash
npm install
npm run dev
```

## Verification
```bash
npm test && npm run typecheck && npm run lint && npm run build
```
