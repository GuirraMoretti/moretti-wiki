# Story 3 — Acceptance Criteria

**Story:** As a visitor, I want dedicated pages for About, Projects, Research, News, Notes, and CV so I can explore Guilherme's work in depth.

## Normal Case

1. **About Page (`/[locale]/about`):**
   - Renders Guilherme's extended biography explaining how his **Product Ops / AI Builder** practice and **Research** work run together.
   - Displays structured sections for **Work Experience** (role, organization, period, location, summary & highlights), **Education**, and **Core Competencies** grouped by theme.
2. **Projects Page (`/[locale]/projects`):**
   - Displays all published projects (both featured and non-featured).
   - Provides a clean, sharp category filter (`All` + unique project categories) allowing visitors to filter projects client-side without full page reload.
3. **Research Page (`/[locale]/research`):**
   - Displays all published research works & publications (IHC 2026 Poster, REIC/SBC 2026 paper, UFC Thesis) with venue, year, optional award/distinction badge, full summary, and external DOI/repository links.
4. **News Page (`/[locale]/news`):**
   - Displays the complete reverse-chronological archive of all published news/milestones (not limited to 4 items like the landing page).
5. **Notes Index (`/[locale]/notes`) & Note Detail (`/[locale]/notes/[slug]`):**
   - Index lists all published notes with date, topic tag, title, and excerpt; clicking a note navigates to `/[locale]/notes/[slug]`.
   - Detail page renders the full localized note content (paragraphs/sections), publication date, topic tag, and a `"← Back to Notes"` link.
6. **CV Page (`/[locale]/cv`):**
   - Displays a clean, printable/scannable structured CV (Experience, Education, Honors, Certifications, Languages, Skills).
   - Includes a PDF action: links to `profile.cvPdfUrl` (download/open PDF) when configured, or provides a clean `"Print / Save as PDF"` button when no PDF URL is uploaded yet.
7. **Clickable Card/Row Hyperlink Model (matching `matheus.wiki`):**
   - Every honor, news item, publication, and project supports a hyperlink (`url`, external or internal).
   - When `url` is present, the entire row/card acts as a clean hyperlink (external URLs open in a new tab with `rel="noopener noreferrer"`; internal paths navigate via localized Next.js `<Link>`).
8. **Full EN / PT / ES Localization:**
   - All 6 pages and note detail routes localize headings, labels, filters, and content across `en`, `pt`, and `es` with automatic fallback to `en`.

## Edge Cases

1. **Unknown note slug:** Visiting `/[locale]/notes/non-existent-slug` triggers `notFound()` cleanly.
2. **Unpublished items hidden:** Unpublished projects, news, notes, or research items never appear on public subpages (nor at `/notes/[slug]`).
3. **Empty states:** If a collection has zero published items (e.g., all notes unpublished), the subpage renders a clean localized empty-state message instead of crashing.
4. **External links security:** Every external link (`http`/`https`) includes `target="_blank"` and `rel="noopener noreferrer"`.
5. **Responsive & print-friendly:** All subpages stack cleanly on mobile (`< 768px`) without horizontal overflow, and `/cv` renders cleanly for printing.
