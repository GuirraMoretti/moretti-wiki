# Story 2 — Acceptance Criteria

**Story:** As a visitor, I want to see a summary landing page with Guilherme's bio, availability callout, select honors, recent news, publications, and featured projects.

## Normal Case

1. **Intro & Dual Positioning Bio:**
   - Displays a headshot image (or clean editorial monogram fallback when no photo URL is configured) alongside Guilherme's concise bio explaining both his **Product Ops / AI Builder** work (ABC Fitness Evo, LIA) and **Applied Research** (UFC, Universidad de Cádiz, Multi-Agent RAG / HCI), showing how they reinforce each other.
   - Includes a localized `"More about me →"` link navigating to `/[locale]/about`.
2. **Availability Callout Box:**
   - Renders directly beneath the bio inside a subtle `#e6f4f1` tinted callout box (sharp corners, no heavy side bar).
   - Displays Guilherme's current availability for remote Product Ops / AI Automation roles and M.Sc./research collaborations, with a clickable `mailto:guilherme.morettti@gmail.com` link.
3. **Select Honors Section:**
   - Header displays localized `"Select Honors"` with a right-aligned `"View all"` link to `/[locale]/cv`.
   - Renders a compact list of up to 6 key honors (Summa Cum Laude thesis, <1% Universidad de Cádiz scholarship, IHC 2026 Poster, REIC/SBC 2026 paper, WESAAC 2025 Best Poster, 2x Empreende UFC) with icon/badge, title, short note, and right-aligned year.
4. **Recent News Section:**
   - Header displays localized `"Recent News"` with a right-aligned `"View all"` link to `/[locale]/news`.
   - Displays the 4 most recent milestones in reverse-chronological order with date, title, and concise summary.
5. **Recent Research / Publications Section:**
   - Header displays localized `"Research & Publications"` with a right-aligned `"View all"` link to `/[locale]/research`.
   - Displays Guilherme's 3 publications/research works (IHC 2026 Poster, REIC/SBC 2026 DOI paper, UFC Undergraduate Thesis) with venue/year badge, title, concise abstract summary, and external DOI/repository link where available.
6. **Featured Projects Section:**
   - Header displays localized `"Featured Projects"` with a right-aligned `"View all"` link to `/[locale]/projects`.
   - Displays featured projects (LIA Voice AI, Multi-Agent RAG Feedback Intelligence, AI Product Usage Intelligence Slack Agent, Product Pipeline Report, NYC Datacenter Site Selection) with category tag, title, impact summary, tech stack tags, and link (when public).
7. **Full EN / PT / ES Localization:**
   - Switching between `/en`, `/pt`, and `/es` renders all landing page headings, links, bio, callout, honors, news, publications, and projects in the active locale.

## Edge Cases

1. **Missing translation fallback:** If any content item is missing a `pt` or `es` translation, it gracefully renders the `en` text via `resolveLocalizedText()`.
2. **Missing headshot or thumbnail:** If `headshotUrl` is empty/null, the intro renders a clean sharp-edged editorial monogram (`GM`) placeholder with proper `aria-label` instead of a broken image.
3. **Empty section handling:** If a section's item array is empty (e.g., future admin unpublishes all items in a section), that section is omitted cleanly rather than rendering an empty header.
4. **Responsive layout:** On mobile (`< 768px`), the intro photo/monogram stacks cleanly above the bio, and cards/rows remain readable without horizontal overflow.
5. **External links security:** All external links (`DOI`, `RIUFC`, `GitHub`) open in a new tab with `rel="noopener noreferrer"`.
