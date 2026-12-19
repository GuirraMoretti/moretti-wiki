# Story 19 — Acceptance Criteria

## Story
As a visitor and site owner, I want an inviting, discreet, context-rich "Schedule a meeting" experience that clearly explains *why* to act (instead of just a bare calendar icon), starting with prototype options for review before implementation.

## Normal Cases

### 1. Clean Header Social Row (`SiteHeader`)
- The bare `Calendar` icon (which lacked context for visitors) is removed from `SiteHeader` on both desktop and mobile viewports, leaving the social icon row focused on profile and direct contact links (GitHub, LinkedIn, ORCID, Google Scholar, CV, Email).

### 2. Upgraded Hero Availability Callout with Email + Quick Chat Action Row (`LandingIntro`)
- The `#e6f4f1` (`--color-primary-tint`) availability callout box beneath the bio in `LandingIntro` is organized into two crisp stacked parts inside the same editorial container:
  1. **Top:** The admin-editable localized `profile.callout` copy (preserving safe `**bold**` inline markdown).
  2. **Bottom action row** (separated by a subtle hairline divider `border-t border-[var(--color-primary)]/20`):
     - Contact prompt + direct email link (`{contactPrompt} {profile.email}` -> `mailto:${profile.email}`).
     - Localized `"or"` connector (`or` / `ou` / `o`).
     - Sharp editorial CTA badge (`■ Open for a quick chat ↗`) with white fill, `1px` `--color-primary` border, `0px` corners, `7px × 7px` square teal dot (`aria-hidden="true"`), and `ArrowUpRight` cue, opening `calendarUrl` in a new tab (`target="_blank" rel="noopener noreferrer"`).

### 3. Editable Scheduling URL, Email & Profile Links in `/admin/profile`
- `/admin/profile` already allows editing `email`, `linkedin_url`, `github_url`, `orcid_url`, `scholar_url`, `same_as_urls`, and localized `callout`.
- Add a **"Scheduling / Calendar URL"** (`calendar_url`) field to `/admin/profile` (`ProfileEditorForm`), validated via `sanitizeSafeUrl` in `saveProfileAction` and persisted to `site_profile.calendar_url`.
- Saving a new `calendar_url` updates both the Hero quick-chat badge (`LandingIntro`) and the footer `"Schedule a chat"` link (`SiteFooter`) across public pages after revalidation.
- Clearing `calendar_url` in `/admin/profile` persists `null` and cleanly hides both the Hero quick-chat badge (+ `"or"` connector) and the footer `"Schedule a chat"` link.

### 4. Multilingual Copy (`EN / PT / ES`)
- Localized labels are defined in `src/lib/i18n/dictionaries.ts` (no fixed duration so Google Calendar slot length remains flexible):
  - **`landing.orConnector`:** `"or"` (EN) / `"ou"` (PT) / `"o"` (ES)
  - **`landing.openForChat`:** `"Open for a quick chat"` (EN) / `"Aberto para um bate-papo"` (PT) / `"Abierto a una charla rápida"` (ES)

### 5. Responsive & Accessible Behavior
- On desktop and mobile, the bottom action row uses `flex-wrap items-center` so the email link, `"or"` connector, and quick-chat badge wrap cleanly without horizontal overflow.
- `SiteFooter` preserves its existing `"Schedule a chat"` external link cleanly.

## Edge Cases
- **Missing / Empty `calendarUrl`:** When `calendarUrl` is undefined or blank, the `"or"` connector and `"Open for a quick chat"` badge are omitted cleanly while the callout text and email link continue to render normally.
- **Missing / Empty `profile.email`:** When `profile.email` is empty, the email prompt and `"or"` connector are omitted cleanly while the quick-chat badge (if `calendarUrl` is present) still renders cleanly.
- **Both `profile.email` and `calendarUrl` Empty:** The bottom action row (and its top divider) are omitted cleanly; only `profile.callout` renders.
- **External Link Security:** The quick-chat anchor always includes `target="_blank"` and `rel="noopener noreferrer"`.
- **Lint & Test Hygiene:** Unused `Calendar` icon import and unused `calendarUrl` prop handling in `SiteHeader` are cleaned up cleanly so `tsc --noEmit`, `eslint`, `vitest`, and `next build` pass with zero warnings/errors.

---

## Patch 19.1 — `/agenda` Calendar Shortcut

### Story
As the site owner, I want a short, shareable `/agenda` URL that sends people straight to the scheduling calendar link I configured in `/admin/profile`.

### Normal Cases
- `GET /agenda` responds `307 Temporary Redirect` with `Location` set to `site_profile.calendar_url` (the admin "Scheduling / Calendar URL").
- Updating `calendar_url` in `/admin/profile` changes the `/agenda` target after revalidation (≤ 60s), with no code change.
- `/agenda` is a static route and takes precedence over the `[locale]` dynamic segment.

### Edge Cases
- **No fallback:** When `calendar_url` is unset, `null` or blank, `/agenda` does **not** redirect to `DEFAULT_CALENDAR_URL`; it responds `404 "Calendar link not configured."`.
- **Open-redirect safety:** A stored value that is malformed or not `https:` (e.g. `http://…`, `javascript:…`) responds `404` instead of redirecting.
- **Supabase unavailable:** `getSiteProfile()` returns `EMPTY_PROFILE` (no `calendarUrl`), so `/agenda` responds `404`.
