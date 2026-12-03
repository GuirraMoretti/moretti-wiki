# Story 5 — View

## Visual Consistency (from `ui.md`)
- Shares the exact same light-only, sharp (`0px` radius), `#0f766e` deep teal aesthetic and `Inter` typography as the public site.
- Never indexed (`noindex, nofollow`).

## `/admin/login`
- Centered sharp card (`max-w-md border border-[var(--color-border)] bg-white p-8`) on `#f8fafc` subtle background.
- Header: `moretti-wiki · Admin` eyebrow + `Sign in` heading.
- Crisp sharp inputs for Email and Password, full-width `#0f766e` submit button, and sharp inline error alert banner when credentials fail or user is unauthorized.

## `/admin` Dashboard Shell
- **Top bar:** `Guilherme Moretti · Admin` on left, signed-in email + `View Site ↗` link + sharp `Sign out` button on right.
- **Layout:** Responsive 2-column admin shell (`w-56` left sidebar nav on desktop, horizontal nav strip on mobile) + main workspace area.
- **Overview Cards:** 3-column responsive grid of sharp summary cards (`Honors`, `News`, `Publications`, `Projects`, `Experiences`, `Notes`) displaying total count, published count, and a clean `Manage →` link.
