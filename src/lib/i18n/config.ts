export const LOCALES = ["en", "pt", "es"] as const;

export type Locale = (typeof LOCALES)[number];

/** Publicly active locales. Add "pt" / "es" back here to re-enable them. */
export const ACTIVE_LOCALES: readonly Locale[] = ["en"] as const;

export const DEFAULT_LOCALE: Locale = "en";

export const LOCALE_LABELS: Record<Locale, string> = {
  en: "EN",
  pt: "PT",
  es: "ES",
};

export const LOCALE_NAMES: Record<Locale, string> = {
  en: "English",
  pt: "Português",
  es: "Español",
};

export type NavKey =
  | "home"
  | "about"
  | "blog"
  | "projects"
  | "research"
  | "news"
  | "notes"
  | "cv";

export interface NavItem {
  key: NavKey;
  segment: string;
}

/** Primary nav items. */
export const NAV_ITEMS: readonly NavItem[] = [
  { key: "home", segment: "" },
  { key: "about", segment: "/about" },
  { key: "blog", segment: "/blog" },
  { key: "research", segment: "/research" },
  { key: "news", segment: "/news" },
  { key: "cv", segment: "/cv" },
] as const;

export function isValidLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

export function isActiveLocale(value: string): value is Locale {
  return (ACTIVE_LOCALES as readonly string[]).includes(value);
}

/**
 * Public URLs have no locale prefix (the site is English-only): pages live at
 * `/`, `/research`, ... and are rewritten internally to the `[locale]` routes
 * in next.config.ts. `locale` is kept in the signature for the callers.
 */
export function buildLocalizedHref(_locale: Locale, segment: string): string {
  void _locale;
  if (!segment) return "/";
  return segment.startsWith("/") ? segment : `/${segment}`;
}

export function localizePath(pathname: string, targetLocale: Locale): string {
  const normalized = pathname.startsWith("/") ? pathname : `/${pathname}`;
  const segments = normalized.split("/").filter(Boolean);

  if (segments.length === 0) {
    return `/${targetLocale}`;
  }

  if (isValidLocale(segments[0])) {
    const rest = segments.slice(1).join("/");
    return rest ? `/${targetLocale}/${rest}` : `/${targetLocale}`;
  }

  return `/${targetLocale}/${segments.join("/")}`;
}
