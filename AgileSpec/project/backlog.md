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

11. [ ] As the site owner, I want a unified `entries` content model and single `/admin/feed` composer (where Milestones, Posts, Research, Projects, Notes, Honors, and Certifications share one source of truth with a `Show in Recent News` toggle), and I want the `/cv` page to be PDF-only.
