# Story 13 — Acceptance Criteria

## Story
As the site owner, I want a live preview panel inside the `/admin/feed` composer so I can see exactly how an entry renders across its public views (News row, Project card, Research card, Honor row, Note row) in EN/PT/ES before saving.

## Normal Cases

### 1. Live Preview Panel in `/admin/feed` Composer
- Whenever the `/admin/feed` composer is open (creating a new entry or editing an existing one), a **Live Preview** panel is available (toggleable via a `Show Preview / Hide Preview` button, shown by default on desktop and collapsible on smaller viewports).
- Typing in any composer field (`Title`, `Summary`, `Date`, `Display Year`, `Category`, `Venue`, `Link Label`, `Badge`, `Project Category`, `Tech Stack`, `Topic`, `Issuer`, `URL`) updates the preview in real time without saving to Supabase.
- Selecting or cropping an image in `ThumbnailField` immediately renders that local preview image inside the preview card/row; checking "Remove current photo" or clicking "Clear selection" immediately removes it from the preview.

### 2. Multi-View Rendering Using Real Public Components
- The preview renders using the **same public components and mappers** as the live site so styling and layout match production:
  - `milestone` / `post`: renders as a **Recent News** row (`NewsList`).
  - `project`: renders as a **Project Card** (`ProjectsList`).
  - `research`: renders as a **Research Card** (`ResearchList`).
  - `honor`: renders as an **Honor Row** (`HonorsList`).
  - `note`: renders as a **Note Row** matching `/[locale]/notes`.
  - `certification`: renders as a **Recent News** row (`NewsList`) with issuer/year context.
- When `Show in Recent News` is checked on a non-news entry (`project`, `research`, `honor`, `note`, `certification`), the preview header displays view switcher tabs (e.g., `Project Card` | `Recent News`) so the owner can inspect **both** public appearances before saving.
- Switching the **Entry Type** in the composer (`Milestone` → `Post` → `Project` → `Research`, etc.) immediately updates the available preview view(s) to match the new type.

### 3. Multilingual Preview Switcher (`EN | PT | ES`)
- The preview panel includes an `EN | PT | ES` language switcher so the owner can verify localized copy and confirm automatic `EN` fallback when `PT` or `ES` fields are left blank.

## Edge Cases
- **Blank title on new entry:** Before the owner types an English title, the preview renders a clean placeholder title (e.g., `"Untitled Entry"`) instead of failing validation or rendering an empty card.
- **No accidental navigation:** Links inside the rendered preview (`CardLink` / `<a>` / `<Link>`) are non-interactive (`pointer-events-none` / `aria-disabled`) so clicking inside the preview never navigates away from unsaved composer edits.
- **Unchecking `Show in Recent News` while viewing the `Recent News` tab:** Automatically switches the active preview tab back to the entry's primary dedicated view (or shows a subtle `"Hidden from Recent News"` notice for `milestone`/`post`/`certification` entries).
- **Draft badge indicator:** If `Published` is unchecked, the preview header displays a subtle `Draft — not visible publicly` indicator while still rendering the card preview.
- **Permanent QA regression coverage:** Automated tests in `FeedManager.test.tsx` and `preview-entry.test.ts` cover live typing updates, switching preview views (`Project Card` ↔ `Recent News`), switching `EN | PT | ES` preview locales, and blank-title fallback so future stories cannot break preview behavior.
