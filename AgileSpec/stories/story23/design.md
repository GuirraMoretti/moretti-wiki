# Story 23 — Design

## 1. No Locale Prefix (shipped as Patch 23.0)
- `next.config.ts` `beforeFiles` rewrites serve an explicit list of public paths (`/`, `/about`, `/blog`, `/blog/:slug`, ...) from the existing `src/app/[locale]/*` routes; `buildLocalizedHref` returns unprefixed paths; `src/app/(root)` was removed.
- Remaining for this story: optionally move `src/app/[locale]/*` to a plain route group and drop the `locale` param, once PT/ES are gone.
- No new npm packages; no schema changes (no `tables.md`).

## 2. Redirects (`next.config.ts`)
- Shipped: `redirects()` with `/:lang(en|pt|es)` → `/` and `/:lang(en|pt|es)/:path*` → `/:path*` (`permanent: true`; query kept).
- Remove the `isActiveLocale` redirect from `src/app/[locale]/layout.tsx`; `isValidLocale` (now `en` only) plus `notFound()` handles everything else.

## 3. i18n Module
- `src/lib/i18n/config.ts`: `LOCALES = ["en"] as const`; remove `ACTIVE_LOCALES`, `isActiveLocale`, `localizePath`, `LOCALE_LABELS`, `LOCALE_NAMES` once their callers are gone. Keep `Locale`, `DEFAULT_LOCALE`, `isValidLocale`, `buildLocalizedHref`, `NAV_ITEMS`.
- `src/lib/i18n/dictionaries.ts`: keep only the English dictionary; drop `a11y.languageSwitcher`. `getDictionary(locale)` keeps its signature. `resolveLocalizedText(value)` returns `value.en`.
- Callers of `ACTIVE_LOCALES` (`sitemap.ts`, `seo.ts`, `[locale]/layout.tsx`, `blog/[slug]/page.tsx`) use `LOCALES`.

## 4. Types and Data
- `LocalizedString` becomes `{ en: string }`. The JSONB columns stay as they are, so a later return to multilingual content needs no migration.
- `toLocalizedString` (mappers) reads only `en`; `parseLocalizedField` (form helpers) writes only `en`; `blog-studio.ts` stops carrying over existing `pt`/`es`.
- `seed.ts`: remove `pt`/`es` values.

## 5. Pre-Deploy Check
- A read-only SQL query, documented in the PR, lists rows in `site_profile`, `entries`, and `blog_posts` whose translatable fields have an empty `en` but a non-empty `pt`/`es`, so the owner can fill in English before deploying.

## 6. Components
- Delete `src/components/layout/LanguageSwitcher.tsx` and its two usages in `SiteHeader.tsx`.
- `LocalizedField.tsx`: render a single labeled input/textarea named `<name>_en` (the existing form field name), no tablist.
- `EntryLivePreview.tsx`: remove the locale switcher and its state; render with `"en"`.
- `src/lib/seo.ts`: `buildLocaleAlternates` returns `{ canonical }` only (rename to `buildCanonical`); Open Graph `locale: "en_US"`.

## 7. Testing Strategy
- Update `i18n.test.ts`, `seo.test.ts`, `mappers.test.ts`, `form-helpers.test.ts`, `SiteShell.test.tsx`, `LandingPage.test.tsx`, and admin tests that assert PT/ES tabs or values.
- New tests: `LocalizedField` renders one input with no tablist; `EntryLivePreview` has no locale switcher; `buildCanonical` has no `languages`; mappers ignore `pt`/`es`.
- Redirects are checked in the built app: `/en/research`, `/pt/about` and `/es/blog/<slug>?x=1` return `308` to the unprefixed path; `/fr/about` returns `404`.
- Gate: `npm test && npm run typecheck && npm run lint && npm run build`, plus `grep` showing no `"pt"`/`"es"` locale references outside tests.
