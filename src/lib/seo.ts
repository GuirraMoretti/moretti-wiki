import { DEFAULT_LOCALE, LOCALES, type Locale } from "@/lib/i18n/config";
import { resolveLocalizedText } from "@/lib/i18n/dictionaries";
import type { SiteProfile } from "@/lib/content/types";

function normalizeUrl(raw: string): string | null {
  const trimmed = raw.trim().replace(/\/+$/, "");
  if (!trimmed) return null;
  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    return new URL(withProtocol).toString().replace(/\/+$/, "");
  } catch {
    return null;
  }
}

export function getSiteUrl(
  env: Record<string, string | undefined> = process.env
): string {
  const explicit = env.NEXT_PUBLIC_SITE_URL
    ? normalizeUrl(env.NEXT_PUBLIC_SITE_URL)
    : null;
  if (explicit) return explicit;

  const vercelUrl = env.VERCEL_URL ? normalizeUrl(env.VERCEL_URL) : null;
  if (vercelUrl) return vercelUrl;

  return "http://localhost:3000";
}

export function buildLocaleAlternates(
  segment: string,
  activeLocale: Locale,
  siteUrl: string = getSiteUrl()
) {
  const cleanSegment = segment
    ? segment.startsWith("/")
      ? segment
      : `/${segment}`
    : "";

  const languages: Record<string, string> = {};
  for (const locale of LOCALES) {
    languages[locale] = `${siteUrl}/${locale}${cleanSegment}`;
  }
  languages["x-default"] = `${siteUrl}/${DEFAULT_LOCALE}${cleanSegment}`;

  return {
    canonical: `${siteUrl}/${activeLocale}${cleanSegment}`,
    languages,
  };
}

export function buildProfileJsonLd(
  profile: SiteProfile,
  locale: Locale,
  siteUrl: string = getSiteUrl()
) {
  const sameAs = [
    profile.linkedinUrl,
    profile.githubUrl,
    profile.orcidUrl,
    profile.scholarUrl,
  ].filter(Boolean);

  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${siteUrl}/${locale}`,
    inLanguage: locale,
    mainEntity: {
      "@type": "Person",
      name: profile.fullName,
      jobTitle: resolveLocalizedText(profile.headline, locale),
      description: resolveLocalizedText(profile.bio, locale),
      url: `${siteUrl}/${locale}`,
      email: `mailto:${profile.email}`,
      ...(profile.headshotUrl ? { image: `${siteUrl}/api/headshot` } : {}),
      sameAs,
      alumniOf: [
        {
          "@type": "CollegeOrUniversity",
          name: "Universidade Federal do Ceará",
        },
        {
          "@type": "CollegeOrUniversity",
          name: "Universidad de Cádiz",
        },
      ],
    },
  };
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
