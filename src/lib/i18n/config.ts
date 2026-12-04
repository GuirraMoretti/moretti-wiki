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
  | "projects"
  | "research"
  | "news"
  | "notes"
  | "cv";

export interface NavItem {
  key: NavKey;
  segment: string;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { key: "home", segment: "" },
  { key: "about", segment: "/about" },
  { key: "projects", segment: "/projects" },
  { key: "research", segment: "/research" },
  { key: "news", segment: "/news" },
  { key: "notes", segment: "/notes" },
  { key: "cv", segment: "/cv" },
] as const;

export function isValidLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

export function isActiveLocale(value: string): value is Locale {
  return (ACTIVE_LOCALES as readonly string[]).includes(value);
}

export function buildLocalizedHref(locale: Locale, segment: string): string {
  return segment ? `/${locale}${segment}` : `/${locale}`;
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
