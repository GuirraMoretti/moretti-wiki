# Story 6 — View

## Visual Style (Consistent with `ui.md`)
- Sharp `0px` corners, hairline `#e8e8e8` borders, crisp white cards on `#f8fafc` workspace background, `#0f766e` primary action buttons, subtle red outline for destructive Delete actions.

## 3-Tab Multilingual Editor (`LocalizedField`)
- Label row on left + compact sharp `EN | PT | ES` tab buttons on right (active tab underlined in `#0f766e`).
- `EN` marked required; `PT` and `ES` show subtle `"Optional — falls back to EN"` placeholder hint.

## Section Layout (All 5 Collection Pages)
- Top header: Section title + sharp `+ Add New` button (`bg-[var(--color-primary)] text-white`).
- When creating or editing: sharp white form panel at the top with `Save` and `Cancel` buttons and inline status/error banner.
- Below: clean hairline-divided table/list of existing items showing Order/Date, Title (EN), Published status badge (`Published` teal tint / `Draft` muted slate), and compact `Toggle` / `Edit` / `Delete` actions.

## Profile & Media Page (`/admin/profile`)
- Two sharp sections:
  1. **Media Uploads:** Side-by-side sharp cards for **Headshot Photo** (live preview if uploaded + file picker) and **CV PDF** (current PDF link if uploaded + file picker).
  2. **Identity & Copy:** Full Name, Email, LinkedIn, GitHub, plus 3-tab `LocalizedField` editors for Headline, Bio, Extended Bio, and Availability Callout, with a bottom `Save Profile` button.
