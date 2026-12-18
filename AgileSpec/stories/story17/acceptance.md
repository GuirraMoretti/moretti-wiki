# Story 17 — Acceptance Criteria

## Story
As the site owner, I want to eliminate password brute-force risk on `/admin` using passwordless Supabase OAuth-only login (GitHub or Google, removing email/password auth and hardcoded email hints) with zero extra infrastructure, and run a `cloudflare-security-audit` across the codebase to validate and remediate any confirmed exploitable vulnerabilities.

## Normal Cases

### 1. Passwordless OAuth-Only Login UI (`/admin/login`)
- `/admin/login` no longer renders email or password `<input>` fields, removes the hardcoded email placeholder, and exposes no `signInWithPassword` server action.
- `/admin/login` renders a clean OAuth sign-in button (**"Continue with GitHub"** by default, or the configured OAuth provider) that initiates Supabase PKCE OAuth (`supabase.auth.signInWithOAuth`) and redirects the browser to the provider's authorization screen.
- When Supabase env vars are missing/unconfigured, `/admin/login` shows the configuration warning alert and disables the OAuth sign-in button.
- An already-authorized admin visiting `/admin/login` is redirected directly to `/admin`.

### 2. OAuth Callback & Strict Authorization (`/admin/auth/callback`)
- `/admin/auth/callback` is reachable through `src/middleware.ts` without being prematurely redirected to `/admin/login`.
- When called with a valid `?code=...` from Supabase OAuth:
  - Exchanges the code for a Supabase SSR session (`exchangeCodeForSession(code)`).
  - Verifies the authenticated user via `isAuthorizedAdminUser(user)` (`ADMIN_EMAILS` allowlist + `app_metadata.role` check).
  - If authorized, redirects to `/admin`.
  - If **not** authorized, immediately signs out (`supabase.auth.signOut()`) to clear any session cookies and redirects to `/admin/login?error=unauthorized`.

### 3. Defense-in-Depth & Public Hygiene
- Existing `src/middleware.ts` continues protecting `/admin/*` (excluding `/admin/login` and `/admin/auth/callback`) using Supabase SSR session validation + `isAuthorizedAdminUser()`.
- Existing `ProtectedAdminLayout` (`src/app/admin/(protected)/layout.tsx`) and PostgreSQL RLS (`public.is_admin()` requiring `app_metadata.role = 'admin'`) remain enforced unchanged.
- `src/app/robots.ts` no longer advertises `/admin` or `/admin/` in `robots.txt` (`AdminRootLayout` already enforces `<meta name="robots" content="noindex, nofollow" />`).
- A concise setup checklist documents the 1-time Supabase Dashboard toggles needed to complete brute-force elimination (enable OAuth provider, add `/admin/auth/callback` Redirect URL, disable Email/Password sign-in, disable public sign-ups).

### 4. Codebase Security Audit (`cloudflare-security-audit`)
- After implementing the OAuth-only admin login, run the 6-phase `cloudflare-security-audit` methodology locally and non-destructively against this repository (`/home/gui/homepag`), specifically covering:
  - Admin auth, OAuth callback, middleware, Server Actions (`crud-actions.ts`, `entry-actions.ts`, `actions.ts`), and Supabase RLS (`supabase/schema.sql`).
  - Public API/proxy routes (`/api/assets/[...path]`, `/api/headshot`, `/resume.pdf`), redirects, JSON-LD / inline markdown rendering (XSS), and upload validation.
- Audit artifacts (`target.json`, `architecture.md`, `REPORT.md`, `FINDINGS-DETAIL.md`, `findings.json`) are written **outside** the public git repository in `~/security-audit-skill/<target-id>/run-<N>` (never committed to this public repo).
- Any confirmed **CRITICAL / HIGH / MEDIUM** exploitable findings discovered during the audit are remediated (with regression tests added) or explicitly escalated for developer decision before completing Story 17.
- A concise audit summary (findings count by severity, remediations applied, and remaining hardening notes) is included in the Phase 2 Implementation summary.

## Edge Cases
- **OAuth Provider / Supabase Error Redirect:** If the callback receives `?error=...` (e.g., user canceled OAuth consent or Supabase rejected signup with `access_denied`), `/admin/auth/callback` redirects cleanly to `/admin/login?error=oauth_denied` (or `unauthorized`) with a clear, non-leaky error message.
- **Missing or Invalid `code` Parameter:** Visiting `/admin/auth/callback` directly with no `code` (or an expired/invalid `code`) redirects cleanly to `/admin/login?error=oauth_failed` without throwing a 500 error.
- **Unauthorized OAuth Account:** If a non-admin GitHub/Google account somehow completes OAuth (e.g., if public signups were temporarily left enabled), the callback signs them out immediately so no valid session cookie persists, and redirects to `/admin/login?error=unauthorized`.
- **Supabase Unconfigured at Callback or Action:** Calling the OAuth login action or hitting `/admin/auth/callback` when Supabase env vars are missing returns a clean error / redirect to `/admin/login` without crashing.
- **Open Redirect Prevention:** The OAuth `redirectTo` URL is always constructed strictly for `/admin/auth/callback` on the current trusted origin (never accepting arbitrary external redirect targets from query params).
- **Existing Admin Functionality Preserved:** Sign-out (`signOutAdmin`), `/admin/feed`, `/admin/profile`, CRUD actions, and public pages remain unaffected.
