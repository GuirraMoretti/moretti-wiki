# Story 20 — Design

## 1. Security-First Architecture (No `service_role` Key Required)
Because this app uses only `NEXT_PUBLIC_SUPABASE_ANON_KEY` + PostgreSQL RLS (no `service_role` key in `src/`), public mutations must be strictly controlled at the database layer:
- Revoke direct `INSERT`/`UPDATE`/`DELETE` from `anon` on `blog_comments` and `blog_reactions`.
- Expose two `SECURITY DEFINER` PostgreSQL RPC functions (`set search_path = public`) callable by `anon` and `authenticated`:
  1. **`public.submit_blog_comment(p_entry_slug text, p_author_name text, p_body text, p_ip_hash text)`**
     - Verifies `entries` has a row with `slug = p_entry_slug`, `type = 'note'`, and `published = true`.
     - Validates lengths (`author_name`: 1–80, `body`: 2–2000).
     - Enforces per-IP flood cap: raises error code `'rate_limited'` if `count(*) >= 5` for `p_ip_hash` in the last 1 hour.
     - Computes `recent_count` of all comments in `blog_comments` with `created_at >= now() - interval '1 hour'`.
     - Sets `status := case when recent_count < 3 then 'approved' else 'pending' end`.
     - Inserts and returns `(id, status, author_name, body, created_at)`.
  2. **`public.toggle_blog_reaction(p_entry_slug text, p_voter_hash text)`**
     - Verifies published article exists (`type = 'note'`, `published = true`).
     - Toggles atomically: if a row exists for `(p_entry_slug, p_voter_hash)`, deletes it (`liked = false`); otherwise inserts it (`liked = true`).
     - Returns `(thumbs_up_count, liked)`.
  3. **`public.get_blog_reactions_summary(p_entry_slug text, p_voter_hash text default null)`**
     - Returns `(thumbs_up_count, liked)` without exposing `voter_hash` rows to `anon`.

## 2. Public API Route Handlers (`src/app/api/blog/[slug]/`)
- **`src/lib/blog/engagement.ts`:** Pure helpers for comment validation (`validateCommentInput`), SHA-256 hashing (`hashVisitorIdentity(ip, salt)` using Web Crypto / Node `crypto`), and extracting client IP safely (`x-forwarded-for` first hop / `x-real-ip`).
- **`GET /api/blog/[slug]/reactions` & `POST /api/blog/[slug]/reactions`:**
  - Uses an `HttpOnly`, `SameSite=Lax` anonymous voter cookie (`moretti_voter_id`, random UUID) hashed with server salt (`voter_hash`) so visitors can toggle 👍 cleanly without login or storing PII.
  - `POST` calls `toggle_blog_reaction` and returns `{ count, liked }`.
- **`GET /api/blog/[slug]/comments` & `POST /api/blog/[slug]/comments`:**
  - `GET`: selects only public columns (`id, author_name, body, created_at`) where `entry_slug = slug` and `status = 'approved'`, ordered `created_at asc`.
  - `POST`: validates JSON payload, checks honeypot `website` (silent `200` fake-pending response if filled), hashes IP (`ip_hash`), invokes `submit_blog_comment`, returns `201` with `{ status: "approved" | "pending", comment? }` (or `429` if IP flood cap exceeded, `400` on validation error, `404` on unknown slug).

## 3. Clean Editorial UI (`src/components/blog/ArticleEngagement.tsx`)
- Rendered inside `ArticleFocusReader` right above the `AuthorSignature` footer (inside the same `max-w-[720px]` column, synced to `dark` state):
  - **Row 1 (Thumbs Up):** Compact hairline-bordered horizontal bar — `"Did you enjoy reading this?"` + single `👍 <count>` toggle button (subtle highlight when liked, optimistic update).
  - **Row 2 (Comments):**
    - Heading: `"Got any thoughts on reading? Share them below!"`
    - Approved comments list (clean hairline-divided editorial entries: bold author name + muted date + plain text body).
    - Compact form (`Name` + `Comment` + hidden `website` honeypot + sharp `Post comment` button + inline status/moderation notice).
- Add EN / PT / ES translations in `src/lib/i18n/dictionaries.ts`.

## 4. Admin Moderation (`/admin/comments`)
- `src/app/admin/(protected)/comments/page.tsx` + `src/components/admin/CommentsManager.tsx` + `src/app/admin/(protected)/comment-actions.ts`:
  - Server Actions (`approveCommentAction`, `unapproveCommentAction`, `deleteCommentAction`) all gated by `requireAdminSupabase()` (fail-closed `app_metadata.role === 'admin'`) + UUID check + affected-row verification before `revalidatePath("/", "layout")`.
  - Add `"Comments"` nav link in `src/components/admin/AdminShell.tsx`.

## 5. Testing Strategy
- `src/lib/blog/engagement.test.ts`: input validation (empty/too-long/whitespace), honeypot detection, deterministic identity hashing, and IP extraction.
- `src/components/blog/ArticleEngagement.test.tsx`: Thumbs up toggling & count, comment submission auto-approved flow, comment submission rate-limited pending-moderation message, 429 error display, XSS plain-text rendering, and Light/Dark theme sync.
- `src/components/admin/CommentsManager.test.tsx`: Pending/Approved filter tabs, Approve / Move to Pending / Delete actions.
- Full verification gate: `npm test && npm run typecheck && npm run lint && npm run build`.
