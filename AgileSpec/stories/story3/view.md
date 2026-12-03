# Story 3 — View

## Shared Subpage Conventions (Consistent with `ui.md`)
- Wide `1200px` container, sharp `0px` corners, light-only palette (`#ffffff`, `#f8fafc`, `#e8e8e8`, `#0f766e`, `#e6f4f1`).
- Every subpage opens with `PageTitle`: bold `text-3xl font-extrabold text-[var(--color-heading)]`, optional concise subtitle (`text-[var(--color-muted)]`), and a `border-b-2 border-[var(--color-border)] pb-4 mb-10`.

## Page Layouts
- **About:** Editorial reading column for extended bio (`max-w-[780px]`), followed by full-width hairline-divided **Experience** rows (left period column + right role/company/bullets), **Education**, and a clean 2-column **Core Competencies** grid.
- **Projects:** Horizontal sharp filter bar (`All`, category buttons with `#0f766e` underline/border when active) above the 2-column responsive project grid.
- **Research:** Full-width stack of publication cards with venue eyebrow, award/distinction tint badge, abstract summary, and external DOI/RIUFC link.
- **News:** Full-width reverse-chronological archive cards (date column on left, title/summary/optional link on right).
- **Notes & Note Detail:**
  - Index: Hairline-divided editorial list (date + topic tag + bold clickable title + excerpt).
  - Detail: Clean reading column (`max-w-[780px]`) with `"← Back to Notes"` link, topic & date metadata, bold `h1`, and comfortably spaced paragraphs (`leading-[1.8]`).
- **CV:** Top action bar with sharp `"Download PDF"` / `"Print / Save as PDF"` button (`bg-[var(--color-primary)] text-white`), followed by scannable, print-friendly sections for Experience, Education, Select Honors, Certifications, Languages, and Technical Skills.
