# Story 1 — Acceptance Criteria

**Story:** As a visitor, I want a clean, responsive personal website shell with navigation and an EN/PT/ES language switcher inspired by `matheus.wiki`.

## Normal Case

1. **Default locale routing:** Visiting `/` redirects to `/en` (the default locale).
2. **Site shell & navigation:** Every public page under `/[locale]` renders a consistent header, centered main content container, and footer.
   - Header displays the site owner's name (`Guilherme Moretti`) linking to `/[locale]`.
   - Navigation links render in order: `Home`, `About`, `Projects`, `Research`, `News`, `Notes`, `CV`, localized according to the active locale (`en`, `pt`, `es`).
   - The currently active route is visually highlighted in the navigation bar.
3. **Language switcher (`EN | PT | ES`):**
   - Displays all three locale options in the header.
   - Clicking another locale navigates to the **same page path** in the selected locale (e.g., `/en/projects` → `/pt/projects`) and updates all navigation and shell labels immediately.
   - The active locale is visually distinguished and marked with `aria-current="true"`.
4. **Responsive navigation:**
   - On desktop viewports (`>= 768px`), navigation links and the language switcher appear inline in the header.
   - On mobile viewports (`< 768px`), navigation links collapse behind a toggleable menu button (`aria-expanded`) that opens/closes cleanly and closes when a link is selected.
5. **Footer:** Displays owner name, copyright year, and social/contact icon links (Email, LinkedIn, GitHub).
6. **Placeholder routes:** Navigating to any of the 7 nav items (`/en`, `/en/about`, `/en/projects`, `/en/research`, `/en/news`, `/en/notes`, `/en/cv`) renders a clean localized page shell without 404 errors (full page content comes in Stories 2–3).

## Edge Cases

1. **Unsupported locale in URL:** Visiting an invalid locale prefix (e.g., `/fr/about`) returns a clean 404 page (or redirects to `/en` only for root `/`, while invalid locales render `notFound()`).
2. **HTML `lang` attribute:** The rendered `<html lang="...">` attribute reflects the active locale (`en`, `pt`, or `es`).
3. **Keyboard & accessibility:** All navigation links, the mobile menu toggle, and the language switcher are reachable and operable via keyboard with visible focus indicators and proper ARIA attributes.
4. **Missing translation key fallback:** The i18n dictionary helper falls back to `en` if a key is missing in `pt` or `es`.
