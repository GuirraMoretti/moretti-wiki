# Story 1 — Design

## Project Bootstrap
- Initialize a Next.js (App Router) + TypeScript + Tailwind CSS project at the repository root (`/home/gui/homepag`).
- Configure Vitest + React Testing Library (`@testing-library/react`, `jsdom`) for automated unit and component tests, plus ESLint and TypeScript strict mode.
- Load the `Inter` Google Font via `next/font/google` in the root layout and expose design tokens as CSS variables in `src/app/globals.css`.

## Routing & i18n Architecture
- Supported locales constant: `LOCALES = ['en', 'pt', 'es'] as const`, `DEFAULT_LOCALE = 'en'`.
- `src/app/page.tsx`: Server-side `redirect('/en')`.
- `src/app/[locale]/layout.tsx`:
  - Validates `locale` against `LOCALES`; calls `notFound()` for unsupported locales.
  - Wraps children in `<SiteShell locale={locale}>` (Header + centered `<main>` + Footer).
  - Sets `<html lang={locale}>` via root/locale layout structure.
- `src/lib/i18n/config.ts`: `isValidLocale()`, `localizePath(pathname, targetLocale)`, and `Locale` type.
- `src/lib/i18n/dictionaries.ts`: Typed UI chrome dictionaries for `en`, `pt`, `es` (navigation labels, footer text, accessibility labels, placeholder headings) with `getDictionary(locale)` falling back to `en` for any missing value.

## Components
- `src/components/layout/SiteShell.tsx`: Page wrapper with sticky/clean header, centered `<main>` container (`max-w-[900px]`), and footer.
- `src/components/layout/SiteHeader.tsx`: Client component handling active nav highlighting (`usePathname`), mobile drawer/dropdown toggle, and `<LanguageSwitcher />`.
- `src/components/layout/LanguageSwitcher.tsx`: Renders `EN | PT | ES` links preserving the current sub-path via `localizePath()`.
- `src/components/layout/SiteFooter.tsx`: Minimal editorial footer with Email, LinkedIn, and GitHub links.

## Placeholder Pages
- Create lightweight localized placeholder pages for `/[locale]`, `/[locale]/about`, `/[locale]/projects`, `/[locale]/research`, `/[locale]/news`, `/[locale]/notes`, and `/[locale]/cv` so every navigation link is functional and testable immediately.

## Testing Strategy
- Unit tests for `isValidLocale`, `localizePath`, and `getDictionary` (including fallback behavior).
- Component tests for `SiteHeader`, `LanguageSwitcher`, and `SiteFooter`:
  - Localized nav labels in `en`, `pt`, `es`
  - Active route highlighting
  - Locale switching preserving current path
  - Mobile menu toggle (`aria-expanded`) open/close behavior
  - Footer links and accessibility attributes
