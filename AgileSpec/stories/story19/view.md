# Story 19 — View Changes

## 1. `SiteHeader`
- **Removed:** Bare `Calendar` icon from both desktop and mobile social rows (leaving GitHub, LinkedIn, ORCID, Google Scholar, CV, and Email).

## 2. `LandingIntro` Hero Availability Callout
- Preserves the sharp `#e6f4f1` (`bg-[var(--color-primary-tint)]`) container beneath the bio (`px-5 py-4`).
- **Top block:** Admin-editable `callout` paragraph (`text-[15.5px] leading-[1.65] text-[var(--color-heading)]`).
- **Bottom action row** (`mt-3 border-t border-[var(--color-primary)]/20 pt-3 flex flex-wrap items-center gap-x-2.5 gap-y-2`):
  - Email prompt (`text-[14.5px] text-[var(--color-text)]`) with bold underlined teal `mailto:` link.
  - Muted connector (`text-sm text-[var(--color-muted)]`): `"or"` / `"ou"` / `"o"`.
  - Sharp editorial badge (`inline-flex items-center gap-1.5 border border-[var(--color-primary)] bg-white px-2.5 py-1 text-[13px] font-bold leading-tight whitespace-nowrap text-[var(--color-primary)] transition-colors hover:bg-[var(--color-primary)] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]`):
    - Leading `7px × 7px` square indicator (`h-[7px] w-[7px] shrink-0 bg-current`, `aria-hidden="true"`).
    - Localized label (`Open for a quick chat` / `Aberto para um bate-papo` / `Abierto a una charla rápida`).
    - Trailing `ArrowUpRight` icon (`h-3.5 w-3.5 shrink-0`, `aria-hidden="true"`).

## 3. `/admin/profile` (`ProfileEditorForm`)
- Add a **"Scheduling / Calendar URL"** (`type="url"`) field in the Identity & Links section alongside Email, LinkedIn URL, and GitHub URL, with helper text explaining that leaving it blank hides the quick-chat button on the public site.
