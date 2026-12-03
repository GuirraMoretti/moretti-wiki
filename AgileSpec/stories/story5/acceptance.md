# Story 5 — Acceptance Criteria

**Story:** As the site owner, I want a protected `/admin` panel with Supabase Auth login so only I can manage site content.

## Normal Case

1. **Unauthenticated redirect:** Visiting `/admin` (or any `/admin/*` sub-route other than `/admin/login`) without an active authenticated admin session redirects to `/admin/login`.
2. **Email + Password Login (`/admin/login`):**
   - Renders a clean, sharp editorial login form (Email + Password + Submit button).
   - Submitting valid credentials for an authorized admin email signs in via Supabase Auth and redirects to `/admin`.
   - Already-authenticated admin users visiting `/admin/login` are redirected directly to `/admin`.
3. **Supabase Auth Only (No Extra Users Table):**
   - Access to `/admin` and admin RLS writes rely purely on Supabase Authentication (`auth.uid() IS NOT NULL`) with public sign-ups disabled in Supabase, without maintaining a separate `public.admin_users` table.
4. **Admin Dashboard Shell (`/admin`):**
   - Displays a clean admin navigation bar/sidebar with links to: `Overview`, `Profile`, `Honors`, `News`, `Research`, `Projects`, `Experience`, `Notes`, and `View Site` (`/en`), plus a **Sign Out** button and the signed-in admin's email.
   - Displays live summary counts from Supabase for each content collection (`Honors`, `News`, `Publications`, `Projects`, `Experiences`, `Notes`) plus quick links to manage each section (full CRUD editors implemented in Story 6).
5. **Sign Out:** Clicking **Sign Out** terminates the Supabase session and redirects to `/admin/login`.

## Edge Cases

1. **Invalid credentials:** Submitting wrong email/password displays a clear, non-leaky inline error message without redirecting.
2. **Non-admin authenticated user:** If an authenticated Supabase user is not in `public.admin_users`, `/admin` refuses access, shows an unauthorized notice (or signs them out and redirects to `/admin/login?error=unauthorized`).
3. **Unconfigured Supabase environment:** If `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` are missing, `/admin/login` displays a clear configuration notice instead of crashing with an unhandled exception.
4. **Public site unaffected:** Adding `/admin` routes and auth middleware does not break static generation or public access to `/`, `/en/*`, `/pt/*`, or `/es/*`.
