# Backlog

Stories are listed in priority order.

1. [x] As a visitor, I want a clean, responsive personal website shell with navigation and an EN/PT/ES language switcher inspired by `matheus.wiki`.

2. [x] As a visitor, I want to see a summary landing page with Guilherme's bio, availability callout, select honors, recent news, publications, and featured projects.

3. [x] As a visitor, I want dedicated pages for About, Projects, Research, News, Notes, and CV so I can explore Guilherme's work in depth.

4. [x] As the site owner, I want all website content stored in Supabase PostgreSQL (with multilingual EN/PT/ES support) and seeded from my organized content inventory.

5. [x] As the site owner, I want a protected `/admin` panel with Supabase Auth login so only I can manage site content.

6. [x] As the site owner, I want to create, edit, reorder, publish/unpublish, and delete profile info, news, honors, projects, publications, and notes (plus upload images and CV PDF) from the admin panel.

7. [x] As a visitor and search engine, I want fast page loads, proper Open Graph / JSON-LD ProfilePage metadata, sitemap, and Vercel-ready deployment configuration.

8. [x] As the site owner, I want `Source Sans 3` typography, own-domain `/resume.pdf` and `/api/assets/*` proxies, visual card thumbnails, a `matheus.wiki`-style News board with modal, drag-and-drop uploads with live preview, and drag-and-drop Honors reordering.

9. [x] As the site owner, I want the landing page headshot to have rounded corners and an interactive photo cropper (pan + zoom) in `/admin` so I can frame my photo before uploading.

10. [x] As the site owner, I want Recent News positioned prominently next to the Hero on the landing page, and an optional "Also post to Recent News" toggle when creating Research, Projects, Notes, or Honors in `/admin` so updates flow automatically without double entry.

11. [x] As the site owner, I want a unified `entries` content model and single `/admin/feed` composer (where Milestones, Posts, Research, Projects, Notes, Honors, and Certifications share one source of truth with a `Show in Recent News` toggle), and I want the `/cv` page to be PDF-only.

12. [-] ~~As the site owner and visitor, I want a cohesive Swiss-Tech Research Lab Design System (`Geist Sans` + `Geist Mono`, 2px–4px micro-radius, Light + Obsidian Dark mode, reusable `src/components/ui/*` primitives, functional micro-motion, and a `/[locale]/design-system` living styleguide) applied across all public pages, with a tightened centered masthead and a connected 50/50 Builder + Researcher Home UX (`All | Builder | Research` lens switcher and central thesis).~~ *(Superseded — site reverted to the light-only `matheus.wiki` design system in `AgileSpec/project/ui.md`; unused `src/components/ui`, `/[locale]/design-system`, `ThemeToggle`, and `lens.ts` removed.)*

13. [x] As the site owner, I want a live preview panel inside the `/admin/feed` composer so I can see exactly how an entry renders across its public views (News row, Project card, Research card, Honor row, Note row) in EN/PT/ES before saving.

14. [x] As a visitor and site owner, I want a `matheus.wiki`-style Story Modal with multi-paragraph descriptions, an interactive multi-photo carousel (`prev`/`next` arrows + dots + keyboard navigation), and a labeled Related Links section, manageable from `/admin/feed` and previewable live before saving.

15. [x] As the site owner, I want to crop/re-frame an existing thumbnail directly when editing any entry in `/admin/feed` (or headshot in `/admin/profile`) without re-uploading, making "Edit / Crop Thumbnail" the primary action and "Upload new photo" a secondary action whenever an image already exists.

16. [x] As the site owner, I want complete Schema.org `Person` JSON-LD structured data in the homepage `<head>` (with `name`, `alternateName`, `url`, `image`, `jobTitle`, `affiliation`, and comprehensive `sameAs` profile links editable from `/admin/profile`) and verified with zero errors in Google's Rich Results Test and the Schema.org Validator (Steps 2 & 3 of `docs/google-knowledge-panel-guide.md`).

17. [x] As the site owner, I want to eliminate password brute-force risk on `/admin` using passwordless Supabase OAuth-only login (GitHub or Google, removing email/password auth and hardcoded email hints) with zero extra infrastructure, and run a `cloudflare-security-audit` across the codebase to validate and remediate any confirmed exploitable vulnerabilities.

18. [x] As a visitor and site owner, I want a Supabase-backed `/[locale]/blog` section (replacing `/notes` in primary navigation and inspired by `jaugustodev.com.br/en/blog`) featuring category filters, `Ctrl+K` live search, featured badges, and a rich article reader with Markdown rendering, reading time, sticky "On this page" table of contents, heading anchor links, syntax-highlighted code blocks, and zoomable images — manageable from `/admin`.

19. [x] As a visitor and site owner, I want an inviting, context-rich "Schedule a meeting" experience that clearly explains *why* and *what* to book a chat about (instead of just a bare calendar icon), starting with prototype options for review before implementation.

20. [x] As a reader and site owner, I want a clean editorial Thumbs Up reaction (`👍`) and "Got any thoughts on reading? Share them below!" comments section at the end of each blog article, backed by Supabase with automatic rate-limited moderation (first 3 comments/hour auto-approved; 4th+ queued as `pending` for admin approval in `/admin/comments`).

21. [x] As the site owner, I want a dedicated, singular Blog Writing Studio (`/admin/blog`, `/admin/blog/new`, `/admin/blog/[id]`) designed specifically for writing articles anywhere on both mobile and desktop — with distraction-free editing, Markdown formatting toolbar, one-tap inline image upload, live Editorial Focus Mode preview, slide-over post settings, instant cloud `Save Draft` + `Publish`, and automatic local recovery so writing is never lost.

22. [ ] As the site owner, I want a protected, English-only `/admin/signature` email signature generator (`Classic` / `Compact` layouts, live inbox-style preview, one-click rich copy for Gmail) using a single studio photo stored in Supabase Storage — also used as the site icon — so I can install a consistent academic signature on my `@alu.ufc.br` Gmail account without publishing anything else.

23. [ ] As the site owner, I want my website to be English-only — public pages, admin forms, live previews, SEO metadata, and code — removing every Portuguese/Spanish language path, switcher, dictionary, and translation field, while keeping existing `/en/...` URLs working and permanently redirecting old `/pt/...` and `/es/...` links to their English pages, so I maintain one language without hidden, half-translated content.
