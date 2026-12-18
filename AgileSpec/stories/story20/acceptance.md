# Story 20 — Acceptance Criteria

## Story
As a reader and site owner, I want a clean editorial Thumbs Up reaction (`👍`) and "Got any thoughts on reading? Share them below!" comments section at the end of each blog article, backed by Supabase with automatic rate-limited moderation (first 3 comments/hour auto-approved; 4th+ queued as `pending` for admin approval in `/admin/comments`).

## Normal Cases

### 1. Editorial Thumbs Up Reaction (`👍`) at End of Article
- Rendered cleanly at the bottom of `ArticleFocusReader` (above the Author Signature footer), matching both Light (`#fafaf8`) and Dark (`#111111`) reading room themes with zero visual clutter.
- Shows a single subtle Thumbs Up (`👍`) toggle button with the live count loaded from `/api/blog/[slug]/reactions`.
- Clicking the button toggles the visitor's like (`liked: true/false`) via `POST /api/blog/[slug]/reactions`, persisting per anonymous voter cookie/hash in Supabase (`blog_reactions`) without requiring login.

### 2. "Got any thoughts on reading? Share them below!" Comments Section
- Directly below the Thumbs row, renders the localized prompt (`"Got any thoughts on reading? Share them below!"` in EN, plus PT/ES equivalents) and a clean, compact editorial comment form:
  - `Name` input (1–80 chars, required)
  - `Comment` textarea (2–2000 chars, required)
  - Subtle `Post comment` button
  - Hidden honeypot field (`website`) for silent bot filtering
- Displays all `approved` comments for the article chronologically (author name, relative/formatted date, plain-text comment body rendered safely via React text — zero HTML/XSS execution).

### 3. Automatic Rate-Limited Moderation (3 Comments / Hour Rule)
- Submitting a comment invokes `POST /api/blog/[slug]/comments` → Supabase RPC `public.submit_blog_comment(...)`:
  - **Within hourly auto-publish budget (`< 3` comments created across the site in the last 60 minutes):** Comment is saved with `status = 'approved'`, appears immediately in the article's comment list, and shows a brief confirmation banner.
  - **Above hourly budget (`>= 3` comments in the last 60 minutes):** Comment is saved with `status = 'pending'`, does **not** appear publicly yet, and shows a clear polite notice (*"Thanks! Your comment has been received and is awaiting moderation."*).
  - **Per-IP flood guard:** If the same hashed IP submits `>= 5` comments in the last 60 minutes, the API returns HTTP `429 Too Many Requests` without inserting spam rows.

### 4. Admin Comment Moderation (`/admin/comments`)
- Adds a **Comments** item to `AdminShell` navigation (protected by existing GitHub OAuth + `app_metadata.role === 'admin'` + RLS `public.is_admin()`).
- `/admin/comments` lists all comments with tabs/filters (**Pending** first with count badge, **Approved**, **All**), showing article slug, author name, timestamp, comment text, and status.
- Admin can **Approve** (publishes a pending comment immediately), **Hide / Move to Pending**, or **Delete** any comment via protected Server Actions triggering `revalidatePath("/", "layout")`.

## Edge Cases
- **Direct PostgREST Bypass Prevention:** Anonymous (`anon`) users have **no direct `INSERT`/`UPDATE`/`DELETE`** permissions on `blog_comments` or `blog_reactions` — all public writes go exclusively through `SECURITY DEFINER` RPC functions that enforce the 3/hour moderation rule and input validation server-side.
- **Privacy (No Raw IPs Stored or Exposed):** Visitor IPs are SHA-256 hashed server-side before hitting PostgreSQL; `ip_hash` and `voter_hash` are never returned in public `SELECT` queries or API responses.
- **Bot Honeypot:** Submissions with a non-empty hidden `website` field return a benign `200 OK` without writing to Supabase.
- **Non-Existent or Draft Article Slug:** Attempting to vote or comment on an unknown or unpublished slug returns `404`.
- **Validation Failures:** Blank/too-long names (>80 chars) or empty/too-long comments (<2 or >2000 chars) return `400` with a clear inline error message.
- **XSS Safety:** Comment author names and bodies are rendered strictly as plain escaped React text (`whitespace-pre-wrap break-words`), never `dangerouslySetInnerHTML`.
- **Supabase Unconfigured / Offline Fallback:** If Supabase is unconfigured (e.g., local preview without env vars), the section degrades cleanly without crashing the article page.
