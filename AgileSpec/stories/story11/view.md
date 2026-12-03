# Story 11 — View Specification

## 1. Admin Unified Feed (`/admin/feed`)
- **Top Bar:** Page title `Feed` + subtitle (`Manage milestones, posts, research, projects, notes, honors, and certifications in one place.`) + `+ Add Entry` primary button (`#0f766e`, `0px` radius).
- **Type Filter Strip:** Horizontal sharp-bordered filter tabs:
  `All (N) | Milestone | Post | Research | Project | Note | Honor | Certification`
  Active tab has `#0f766e` bottom border and bold text.
- **Unified Composer Panel (shown when creating/editing):**
  - **Row 1 — Entry Type Selector:** Segmented sharp buttons (`Milestone`, `Post`, `Research`, `Project`, `Note`, `Honor`, `Certification`) so the owner picks what they are publishing with one click.
  - **Row 2 — Shared Fields:**
    - `Title` (`EN | PT | ES` 3-tab `LocalizedField`, `EN` required)
    - `Summary / Description` (`EN | PT | ES` 3-tab `LocalizedField`)
    - `Date (YYYY-MM)` + optional `Display Year` (shown for `Honor`, `Research`, `Certification`)
    - `Link URL` (optional)
    - `Image` (`ThumbnailField` with drag-and-drop upload, live preview, and interactive pan/zoom cropper)
  - **Row 3 — Type-Specific Fields (dynamically shown based on selected type):**
    - `Milestone` / `Post`: `Category` input (e.g., `Career`, `Press`, `LinkedIn`, `Community`)
    - `Research`: `Venue` input, `Link Label` input (e.g., `Read paper`, `DOI`)
    - `Project`: `Category` select (`product | ai | engineering | research`), `Badge` (`LocalizedField`), `Tech Stack` (comma-separated)
    - `Note`: `Slug` input (auto-generated from EN title if empty), `Topic` (`LocalizedField`), `Body` (`LocalizedField` multiline)
    - `Certification`: `Issuer` input (e.g., `Coursera`, `AWS`)
    - `Honor`: (no extra fields beyond `Display Year` and shared fields)
  - **Row 4 — Visibility Toggles:**
    - `[x] Show in Recent News` (controls whether the entry appears on Home *Recent News* and `/news`)
    - `[ ] Featured` (shown for `Project`, `Milestone`, `Post` — highlights in *Selected Work* or `/news` Featured strip)
    - `[x] Published`
  - **Footer:** `Save` / `Cancel` buttons.
- **Feed List:**
  - Hairline-divided rows (`border-[var(--color-border)]`, `0px` radius), each showing:
    - Drag handle + `↑`/`↓` arrows (when filtered to `Honor`, `Project`, or `Research`)
    - Thumbnail preview (if `image_url` set)
    - Type badge (`Milestone`, `Research`, `Project`, etc.) + `In News` teal badge (when `show_in_news = true`) + `Featured` badge + `Draft` badge (when unpublished)
    - Title + date/year + short summary
    - Quick actions: `In News` toggle button, `Publish / Unpublish`, `Edit`, `Delete`.

## 2. Public CV Page (`/[locale]/cv`)
- **Header:** `CV` heading (`text-3xl font-extrabold`) + localized subtitle + right-aligned sharp `#0f766e` button `Open / Download PDF ↗` linking directly to `/resume.pdf`.
- **Body:**
  - If PDF is uploaded: full-width sharp-bordered (`border border-[var(--color-border)]`) embedded PDF viewer (`<iframe src="/resume.pdf" className="h-[82vh] min-h-[720px] w-full bg-[var(--color-surface)]" />`).
  - If no PDF is uploaded: clean centered empty-state box with localized message.
