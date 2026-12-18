# Story 20 — View Changes

## 1. End-of-Article Engagement Block (`ArticleFocusReader` → `ArticleEngagement`)
Placed cleanly at the bottom of the `720px` essay column right above the `AuthorSignature` footer, inheriting both Light (`#fafaf8`) and Dark (`#111111`) reading tokens:

- **Thumbs Bar (top of engagement block):**
  - Top hairline border (`border-t`), compact single row (`flex flex-wrap items-center justify-between gap-3 py-6`).
  - Left: quiet sans prompt (`"Did you enjoy reading this?"` / `"Curtiu a leitura?"`).
  - Right: a single minimal crisp button (`ThumbsUp` + count) with `1px` hairline border (`border-[#dddddd]` light / `border-[#2c2c2c]` dark), active state highlighting cleanly in `#0f766e` / `#5eead4` with subtle tint.
- **Comments Block (directly below Thumbs):**
  - Clean sans heading: **"Got any thoughts on reading? Share them below!"** (`text-[18px] font-bold` in `Playfair Display` or crisp sans — matching the essay's calm editorial voice).
  - **Approved comments list:** Hairline-divided rows (`py-4`), bold sans author name + muted monospace date on one line, clean plain-text paragraph below.
  - **Compact submission form:**
    - Single-row `Name` input (`max-w-xs`) + `Comment` textarea (`rows={3}`), hairline border, matching warm paper/dark surface.
    - Right-aligned compact submit button (`Post comment`) — no rate-limit/moderation rules shown upfront.
    - Inline status alert after submit: green/teal confirmation when published immediately, or calm amber/neutral note when queued for moderation (`status === "pending"`).

## 2. Admin Comments Moderation (`/admin/comments`)
- Added **Comments** tab in `AdminShell` sidebar.
- Clean filter tabs: `Pending (N)` | `Approved (M)` | `All`.
- Hairline-divided rows showing article slug badge, author name, timestamp, full comment text, and inline `Approve` / `Hide` / `Delete` buttons.
