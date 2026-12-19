# Story 19 — Design

## 1. Prototype Decision
After iterating through interactive HTML prototypes (`story19-prototypes.html` and `story19-prototypes-v2.html`), the approved direction is **Option A (Callout + Bottom Contact Action Row)**:
- Removes the ambiguous bare `Calendar` icon from `SiteHeader`.
- Pairs the existing `Feel free to reach out at <email>` prompt with `or` + the sharp **`■ Open for a quick chat ↗`** badge in a clean hairline-divided action row inside `LandingIntro`'s `#e6f4f1` callout box.

## 2. Implementation Changes

### A. Localized Dictionary Keys (`src/lib/i18n/dictionaries.ts`)
- Add to `Dictionary["landing"]`:
  - `orConnector`: `"or"` (EN) / `"ou"` (PT) / `"o"` (ES)
  - `openForChat`: `"Open for a quick chat"` (EN) / `"Aberto para um bate-papo"` (PT) / `"Abierto a una charla rápida"` (ES)

### B. Editable `calendarUrl` in `SiteProfile` & `/admin/profile`
- `src/lib/content/types.ts`: Add `calendarUrl?: string | null` to `SiteProfile` (and set `calendarUrl: DEFAULT_CALENDAR_URL` in `EMPTY_PROFILE` only? Keep `EMPTY_PROFILE.calendarUrl = null` or `undefined`, and resolve fallback cleanly: `SiteShell` and `LandingIntro` read `profile.calendarUrl` with fallback to `DEFAULT_CALENDAR_URL` only when `calendarUrl === undefined`, so explicit `null`/`""` from DB hides the CTA).
- `src/lib/supabase/mappers.ts`: In `mapProfileRow(row)`, map `calendarUrl`: if `"calendar_url" in row`, return `toOptionalString(row.calendar_url) ?? null`; otherwise return `DEFAULT_CALENDAR_URL` (safe fallback before `ALTER TABLE` is run).
- `src/components/admin/ProfileEditorForm.tsx`: Add a **"Scheduling / Calendar URL"** (`name="calendar_url"`, `type="url"`, placeholder `"https://calendar.app.google/..."`) input right alongside Email, LinkedIn, and GitHub.
- `src/app/admin/(protected)/crud-actions.ts`: In `saveProfileAction`, parse `calendarUrl = getOptionalUrl(formData, "calendar_url")` (sanitized via `sanitizeSafeUrl`) and persist `calendar_url: calendarUrl` in `site_profile`.
- `src/components/layout/SiteShell.tsx` & `src/app/[locale]/page.tsx`: Pass resolved `calendarUrl` from `profile` to `SiteFooter` and `LandingIntro`.

### C. Remove Bare Calendar Icon from Header (`src/components/layout/SiteHeader.tsx`)
- Remove the `Calendar` entry from `headerSocials` and remove the unused `Calendar` import from `lucide-react`.
- Keep optional `calendarUrl?: string` on `SiteHeaderProps` (or remove cleanly from `SiteHeader` while keeping it on `SiteFooter` in `SiteShell.tsx` — removing it from `SiteHeader` and `SiteShell`'s `<SiteHeader>` call keeps props strictly minimal and lint-clean).

### D. Hero Callout Contact Row (`src/components/landing/LandingIntro.tsx`)
- Add optional `calendarUrl?: string` prop to `LandingIntroProps` defaulting to `DEFAULT_CALENDAR_URL` (matching `SiteShell.tsx`), allowing callers/tests to override or pass `""` to hide it.
- Render `profile.callout` in the top paragraph of the `#e6f4f1` container, and when `profile.email` or `calendarUrl` is present, render a subtle hairline-separated action row underneath (`mt-3 border-t border-[var(--color-primary)]/20 pt-3 flex flex-wrap items-center gap-x-2.5 gap-y-2`):
  - If `profile.email`: `<span>{dictionary.landing.contactPrompt} <a href={mailto:...}>{profile.email}</a></span>`
  - If both `profile.email` and `calendarUrl`: `<span className="text-sm text-[var(--color-muted)]">{dictionary.landing.orConnector}</span>`
  - If `calendarUrl`: `<a href={calendarUrl} target="_blank" rel="noopener noreferrer">` styled as the sharp white-filled teal-bordered badge (`■ Open for a quick chat ↗`).

### E. Tests (`src/components/layout/SiteShell.test.tsx`, `src/components/landing/LandingPage.test.tsx`, `src/lib/supabase/mappers.test.ts`)
- `SiteShell.test.tsx`:
  - Confirm `SiteHeader` no longer renders the bare `"Schedule a chat"` icon link, while `SiteFooter` still renders `"Schedule a chat"` pointing to `DEFAULT_CALENDAR_URL`.
- `LandingPage.test.tsx`:
  - Verify `LandingIntro` renders `callout`, `mailto:` email link, `"or"` connector, and `"Open for a quick chat"` external link (`target="_blank" rel="noopener noreferrer"`).
  - Verify localized PT (`"ou"`, `"Aberto para um bate-papo"`) and ES (`"o"`, `"Abierto a una charla rápida"`) copy.
  - Verify edge cases: empty `calendarUrl` omits `"or"` and the badge; empty `email` omits `"or"` and `mailto:`; both empty omits the action row cleanly.
- Verification gate: `npm test && npm run typecheck && npm run lint && npm run build`.

## 3. Patch 19.1 — `/agenda` Calendar Shortcut

### A. Resolver (`src/lib/content/calendar.ts`)
- `resolveCalendarRedirectUrl(profile)` returns the trimmed `profile.calendarUrl` only if it parses as an absolute `https:` URL; otherwise `null`. No `DEFAULT_CALENDAR_URL` fallback — the admin link is the single source of truth.

### B. Route Handler (`src/app/agenda/route.ts`)
- `GET` loads `getSiteProfile()` (`revalidate = 60`, matching `/resume.pdf`) and returns `NextResponse.redirect(target, 307)`, or `404 "Calendar link not configured."` when the resolver returns `null`.

### C. Tests (`src/lib/content/calendar.test.ts`)
- Configured https URL is returned as-is.
- Unset / `null` / blank → `null`.
- Non-https / `javascript:` / malformed → `null`.
- Verification gate: `npm test && npm run typecheck && npm run lint`, plus `curl -I /agenda` on `next dev` → `307` to the admin calendar link.
