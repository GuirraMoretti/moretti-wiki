# Story 5 — Design

## Auth & Session Architecture
- `src/middleware.ts`:
  - Matches `/admin/:path*` only (zero overhead on public `/[locale]/*` routes).
  - Refreshes the Supabase SSR auth session cookies via `@supabase/ssr` `createServerClient` when Supabase is configured.
  - Redirects unauthenticated requests to `/admin/*` (except `/admin/login`) to `/admin/login`.
- `src/lib/supabase/auth.ts`:
  - `getAdminSession()`: Server-side helper using `createSupabaseServerClient()` to fetch `supabase.auth.getUser()` directly (no separate `admin_users` table).
  - Returns `{ status: "unconfigured" | "unauthenticated" | "authorized", email?: string }`.
- `supabase/migrations/20261202000003_auth_only_admin.sql`:
  - Updates `public.is_admin()` to `select auth.uid() is not null;` and drops `public.admin_users`.
- Server Actions (`src/app/admin/actions.ts`):
  - `signInAdmin(prevState, formData)` — validates email/password, calls `supabase.auth.signInWithPassword()`, verifies admin allowlist, and redirects to `/admin` (or returns error state).
  - `signOutAdmin()` — calls `supabase.auth.signOut()` and redirects to `/admin/login`.

## Routes & Layouts (`src/app/admin/`)
- `src/app/admin/layout.tsx`:
  - Own root layout (`<html lang="en" className={inter.variable}>`) with `robots: { index: false, follow: false }` so `/admin` is never indexed by search engines.
- `src/app/admin/login/page.tsx`:
  - Renders `<AdminLoginForm />`; redirects to `/admin` if already authorized; shows setup banner if Supabase is unconfigured.
- `src/app/admin/(protected)/layout.tsx`:
  - Calls `getAdminSession()`. Redirects to `/admin/login` (or `/admin/login?error=unauthorized`) if not `"authorized"`.
  - Wraps children in `<AdminShell email={session.email} />`.
- `src/app/admin/(protected)/page.tsx`:
  - Dashboard overview displaying live counts (total + published) for `Honors`, `News`, `Publications`, `Projects`, `Experiences`, and `Notes`, with sharp cards linking to each section route (stubbed cleanly for Story 6 CRUD).

## Components (`src/components/admin/`)
- `AdminLoginForm.tsx` (Client Component): Uses `useActionState` with `signInAdmin`, displays inline validation/auth errors and loading state.
- `AdminShell.tsx`: Minimalist sharp header + left sidebar navigation (`Overview`, `Profile`, `Honors`, `News`, `Research`, `Projects`, `Notes`, `View Site`) + Sign Out form button.

## Testing Strategy
- Unit tests in `src/lib/supabase/auth.test.ts` testing `getAdminSession` states (`unconfigured`, `unauthenticated`, `unauthorized`, `authorized`).
- Component tests in `src/components/admin/AdminAuth.test.tsx` testing `AdminLoginForm` (inputs, error display, unconfigured notice) and `AdminShell` (navigation links, admin email, sign-out button).
