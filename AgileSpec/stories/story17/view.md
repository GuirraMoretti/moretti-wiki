# Story 17 — View Changes

## `/admin/login` (`AdminLoginForm`)
- Preserves the existing light-only, sharp (`0px` radius), `#0f766e` centered card layout (`max-w-md border border-[var(--color-border)] bg-white p-8`).
- **Removed:**
  - `Email` text input (and its hardcoded personal email placeholder).
  - `Password` input.
- **Updated:**
  - Subtitle explains passwordless OAuth sign-in for the authorized admin account.
  - Primary full-width action button (`bg-[var(--color-primary)] text-white`): **"Continue with GitHub"** (or **"Continue with Google"** when `ADMIN_OAUTH_PROVIDER=google`), with provider icon and `"Redirecting..."` pending state.
  - Preserves the configuration warning alert (disabling the button when Supabase is unconfigured), error alert banner (`role="alert"`), and `"← Back to public website"` footer link.
