# Story 17 — Design

## 1. Architecture Decision: Passwordless Supabase OAuth-Only Admin Auth
To eliminate password brute-force risk with zero extra infrastructure (no Cloudflare DNS proxy, no double login, no extra servers):
- Remove `signInWithPassword` and the email/password form completely.
- Authenticate solely via **Supabase OAuth (PKCE flow)** with **GitHub** (default; configurable via optional `ADMIN_OAUTH_PROVIDER` env var supporting `"github"` or `"google"`).
- Delegate credential security, rate limiting, and 2FA/Passkeys to the OAuth provider, backed by three existing Supabase + app safeguards:
  1. **Supabase Dashboard:** Email/Password provider disabled + "Allow new users to sign up" disabled (blocks unknown accounts before creation; existing admin account links automatically by verified email).
  2. **App Layer:** `ADMIN_EMAILS` allowlist + `app_metadata.role` check in `isAuthorizedAdminUser()` (`src/lib/supabase/auth.ts`), enforced in both `/admin/auth/callback` and `src/middleware.ts`.
  3. **Database Layer:** PostgreSQL RLS `public.is_admin()` requires `app_metadata.role = 'admin'` in the signed Supabase JWT.

## 2. Code Changes

### A. OAuth Provider Config (`src/lib/supabase/auth.ts`)
- Add a tiny helper `getAdminOAuthProvider(env?)`: reads optional `ADMIN_OAUTH_PROVIDER` (`"github"` | `"google"`, defaulting to `"github"`).
- Add a helper `buildOAuthCallbackUrl(origin: string)` returning `${origin.replace(/\/$/, "")}/admin/auth/callback`.

### B. Server Actions (`src/app/admin/actions.ts`)
- Remove `signInAdmin` (`signInWithPassword`).
- Add `signInWithOAuthAdmin(_prevState, _formData)`:
  - Checks `isSupabaseConfigured()`; returns clean error if unconfigured.
  - Resolves origin from Next.js `headers()` (`x-forwarded-host` / `host` + `x-forwarded-proto`, falling back to `getSiteUrl()`).
  - Calls `supabase.auth.signInWithOAuth({ provider, options: { redirectTo: buildOAuthCallbackUrl(origin) } })`.
  - Redirects to `data.url` on success, or returns `{ error }` on failure.
- Keep `signOutAdmin` unchanged.

### C. OAuth Callback Route (`src/app/admin/auth/callback/route.ts`)
- `GET` Route Handler (dynamic, `force-dynamic`):
  - If `!isSupabaseConfigured()`, redirect to `/admin/login`.
  - If query contains `error` (e.g., `access_denied`), redirect to `/admin/login?error=oauth_denied`.
  - If query is missing `code`, redirect to `/admin/login?error=oauth_failed`.
  - Create SSR Supabase client (`createSupabaseServerClient()`), call `exchangeCodeForSession(code)`.
  - If exchange fails or no user returned, redirect to `/admin/login?error=oauth_failed`.
  - Validate `isAuthorizedAdminUser(data.user)`:
    - If unauthorized: `await supabase.auth.signOut()` and redirect to `/admin/login?error=unauthorized`.
  - On success: redirect to `/admin`.

### D. Middleware Update (`src/middleware.ts`)
- Treat both `/admin/login` and `/admin/auth/callback` as public auth-handshake routes (`isPublicAdminRoute`) so the OAuth callback can receive `?code=...` before a session cookie exists.
- All other `/admin/*` routes keep existing session + `isAuthorizedAdminUser()` protection unchanged.

### E. Login Page & Form (`src/app/admin/login/page.tsx`, `src/components/admin/AdminLoginForm.tsx`)
- Map `searchParams.error` codes (`unauthorized`, `oauth_denied`, `oauth_failed`) to clear user-facing alerts.
- Replace email/password fields in `AdminLoginForm` with a single OAuth sign-in form button (`Continue with GitHub` / `Continue with Google`) and remove the hardcoded personal email placeholder.

### F. Public Hygiene (`src/app/robots.ts` & `.env.example`)
- Remove `disallow: ["/admin", "/admin/"]` from `src/app/robots.ts` (since `/admin` already sends `noindex, nofollow` via `AdminRootLayout`, avoiding advertising `/admin` in `robots.txt`).
- Document optional `ADMIN_OAUTH_PROVIDER=github` in `.env.example` (alongside `ADMIN_EMAILS`).

## 3. One-Time Supabase + GitHub OAuth Setup (Manual Validation Step)
1. **Create GitHub OAuth App** (*GitHub → Settings → Developer settings → OAuth Apps → New OAuth App*):
   - Homepage URL: `https://<your-production-domain>` (or `http://localhost:3000`)
   - Authorization callback URL: `https://<your-project-ref>.supabase.co/auth/v1/callback`
2. **Supabase Dashboard → Authentication → Providers:**
   - Enable **GitHub** and paste Client ID & Client Secret.
   - Disable **Email** provider (kills password logins completely).
3. **Supabase Dashboard → Authentication → Sign In / Providers (User Signups):**
   - Turn **OFF** *"Allow new users to sign up"*.
4. **Supabase Dashboard → Authentication → URL Configuration → Redirect URLs:**
   - Add `http://localhost:3000/admin/auth/callback` and `https://<your-production-domain>/admin/auth/callback` (plus `https://moretti-wiki.vercel.app/admin/auth/callback` if needed).
5. Verify your existing admin email matches your GitHub primary verified email (Supabase links it automatically and keeps `app_metadata.role = 'admin'`).

## 4. Codebase Security Audit (`cloudflare-security-audit`)
Run the `cloudflare-security-audit` skill (`/home/gui/.gemini/skills/cloudflare-security-audit/SKILL.md`) in **local, non-destructive, source-first** mode on `/home/gui/homepag` right after implementing the OAuth-only admin changes:
1. **Setup & Identity:** Compute canonical repo path + normalized `origin` hash -> store outputs outside the public repo in `~/security-audit-skill/<target-id>/run-<N>` so no vulnerability reports are committed to git.
2. **6-Phase Audit:**
   - **Phase 1 (Recon):** Map Next.js App Router routes, Server Actions, middleware, proxy routes (`/api/assets/[...path]`, `/api/headshot`, `/resume.pdf`), Supabase RLS (`supabase/schema.sql`), and client-side renderers.
   - **Phase 2 (Hunt):** Parallel adversarial hunt focused on auth/RBAC bypass, OAuth callback/open-redirect, Server Action authorization, path traversal / SSRF in asset proxy routes, stored/reflected XSS, upload spoofing, and RLS gaps.
   - **Phase 3 (Validate):** Independently attempt to disprove every candidate finding and confirm exploitability locally (e.g., unit harness / Vitest proof) — separating confirmed exploitable bugs from pure defense-in-depth hardening notes.
   - **Phase 4 & 5 (Report & Structured Output):** Generate `REPORT.md`, `FINDINGS-DETAIL.md`, and schema-validated `findings.json`.
   - **Phase 6 (Independent Verification):** Verify factual claims against source code and reconcile outputs.
3. **Remediation Loop:** Fix all confirmed CRITICAL / HIGH / MEDIUM findings within Story 17 (adding targeted automated regression tests) and re-run the full verification gate.

## 5. Testing Strategy
- Update `src/components/admin/AdminAuth.test.tsx`: verify OAuth-only button renders, no password/email inputs exist, no hardcoded personal email appears, error banners display, and button disables when Supabase is unconfigured.
- Add unit tests for `getAdminOAuthProvider` / `buildOAuthCallbackUrl` in `src/lib/supabase/auth.test.ts`.
- Add unit tests for `/admin/auth/callback` route handler covering: authorized login redirect to `/admin`, unauthorized account signed out + redirect to `?error=unauthorized`, missing/invalid `code`, and `error=access_denied`.
- Verify `src/app/robots.ts` no longer exposes `/admin`.
- Full gate: `npm test && npm run typecheck && npm run lint && npm run build`.
