# moretti-wiki

Source code for the personal website and knowledge hub of **Guilherme Lima Moretti** — **Product Ops / AI Builder + Research**.

This repository powers my live personal homepage, where my industry work (Technical Product Operations, Product Analytics, and AI workflow engineering) and applied research (Product Ops maturity, HCI, and Multi-Agent RAG) live side by side.

---

## Inspirations & Methodology

- **Design & Structure — [matheus.wiki](https://matheus.wiki/):** Inspired by Matheus Kunzler Maldaner's clean, readable editorial homepage, minimalist header & social bar, visual card rhythm, dedicated News board, and clean `/resume.pdf` presentation — adapted into a sharp, light-only teal palette (`Source Sans 3`).
- **Workflow — [AgileSpec](https://github.com/mtov/AgileSpec):** Built from scratch to test **AgileSpec**, an agile spec-driven workflow for AI-assisted software delivery. Every feature was planned, specified, implemented, reviewed, and consolidated through the Specification Alignment Loop in [`AgileSpec/`](./AgileSpec/):
  - [`AgileSpec/project/`](./AgileSpec/project/) — Living project specs (`backlog.md`, `architecture.md`, `ui.md`, `database.md`, `definition-of-done.md`)
  - [`AgileSpec/stories/`](./AgileSpec/stories/) — Per-story acceptance criteria, design decisions, views, and schema specs

---

## How I Built & Use It

1. **Content First:** Before writing application code, I extracted and organized my public career, research, and project history from my personal knowledge base and career repositories.
2. **Trilingual by Design (`EN / PT / ES`):** Every page and content item supports English, Portuguese, and Spanish with automatic fallback to English when a translation is left blank.
3. **Personal Admin CMS (`/admin`):** Rather than editing code or JSON files for every update, I manage the site through a private, Supabase Auth-protected admin panel featuring:
   - A 3-tab (`EN / PT / ES`) multilingual editor for Profile, Honors, News, Research, Projects, and Notes
   - Drag-and-drop photo & CV PDF uploads with an interactive pan/zoom cropper
   - Drag-and-drop reordering for Honors
   - One-click **"Also post to Recent News"** cross-posting when publishing a new paper, project, note, or award
4. **Own-Domain Assets & SEO:** Uploaded headshots, thumbnails, and my CV are stored in Supabase Storage and streamed through my own domain (`/resume.pdf`, `/api/headshot`, `/api/assets/*`), paired with dynamic `sitemap.xml`, `robots.txt`, Open Graph tags, and Schema.org `ProfilePage` JSON-LD.

---

## Tools & Stack

- **Frontend & Routing:** Next.js (App Router), TypeScript, Tailwind CSS
- **Backend, Auth & Storage:** Supabase (PostgreSQL with Row-Level Security, Supabase Auth, Supabase Storage)
- **Testing:** Vitest & React Testing Library
- **Hosting & Delivery:** Vercel

---

## Connect

- **LinkedIn:** [linkedin.com/in/guimoretti](https://www.linkedin.com/in/guimoretti)
- **GitHub:** [github.com/GuirraMoretti](https://github.com/GuirraMoretti)
- **Email:** guilherme.morettti@gmail.com
