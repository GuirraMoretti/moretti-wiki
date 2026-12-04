# Story 13 — View Specification

## 1. Composer Header Toggle
- Inside the `/admin/feed` composer header (`New Milestone` / `Edit Project`), add a right-aligned sharp secondary toggle button (`border border-[var(--color-border)] bg-white px-3 py-1 text-xs font-semibold`):
  - `Hide Preview` (with `EyeOff` icon) when open
  - `Show Preview` (with `Eye` icon) when collapsed

## 2. Live Preview Panel (`EntryLivePreview`)
- Positioned cleanly inside the composer container (stacked cleanly below the composer fields or side-by-side on wide screens `xl:grid-cols-[minmax(0,1fr)_440px]` so both form and preview remain readable without cramping).
- **Panel Top Bar (`bg-[var(--color-surface)] border-b border-[var(--color-border)] px-4 py-2.5`):**
  - Left: `LIVE PREVIEW` uppercase label + status indicator (`Published` in teal or `Draft` in muted slate).
  - Center/Right:
    - **View Switcher tabs** (when multiple views apply, e.g., `Project Card | Recent News` or `Research Card | Recent News`).
    - **`EN | PT | ES` preview locale tabs** matching the admin's underline tab style (`border-b-2 border-[var(--color-primary)]`).
- **Preview Canvas (`bg-white p-5`):**
  - Renders the actual public component (`NewsList`, `ProjectsList`, `ResearchList`, `HonorsList`, or Note row) wrapped in a non-interactive container (`pointer-events-none`) so layout, typography (`Source Sans 3` + monospace dates), sharp `0px` borders, and thumbnails match the live public site 1:1.
  - When a `milestone`, `post`, or `certification` has `Show in Recent News` unchecked, displays a muted inline helper note above the card: `"Show in Recent News is off — this item will not appear in the News feed until enabled."`
