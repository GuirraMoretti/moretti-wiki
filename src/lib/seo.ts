import { ACTIVE_LOCALES, DEFAULT_LOCALE, type Locale } from "@/lib/i18n/config";
import { resolveLocalizedText } from "@/lib/i18n/dictionaries";
import type { BlogPost, SiteProfile } from "@/lib/content/types";
import { toPublicAssetUrl } from "@/lib/supabase/assets";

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

function normalizeHttpUrl(raw: string | undefined | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function stripMarkdown(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/(\*\*|__)(.*?)\1/g, "$2")
    .replace(/(\*|_)(.*?)\1/g, "$2")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

export function buildMetaDescription(
  profile: SiteProfile,
  locale: Locale,
  maxLength = 155
): string {
  const cleanBio = stripMarkdown(resolveLocalizedText(profile.bio, locale));
  const cleanHeadline = stripMarkdown(
    resolveLocalizedText(profile.headline, locale)
  );
  const source = cleanBio || cleanHeadline;
  if (!source) return "";
  if (source.length <= maxLength) return source;

  const firstSentenceMatch = source.match(/^[^.!?]+[.!?]/);
  if (firstSentenceMatch && firstSentenceMatch[0].length <= maxLength) {
    return firstSentenceMatch[0].trim();
  }

  const sliced = source.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(" ");
  const cut = lastSpace > maxLength * 0.6 ? sliced.slice(0, lastSpace) : sliced;
  return `${cut.replace(/[,;:\-—–\s]+$/, "")}…`;
}

/** Site icon (tab/favicon): the studio photo also used in the email signature. */
export const SITE_ICON_PATH = "/api/assets/signature/photo.jpg";

/**
 * Canonical site URL. Server-only: read from `SITE_URL` (no NEXT_PUBLIC_
 * prefix, so it is never inlined into browser bundles). Only call this from
 * server code (Server Components, route handlers, server actions).
 */
export function getSiteUrl(
  env: Record<string, string | undefined> = process.env
): string {
  const explicit = env.SITE_URL ? normalizeUrl(env.SITE_URL) : null;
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
  for (const locale of ACTIVE_LOCALES) {
    languages[locale] = `${siteUrl}/${locale}${cleanSegment}`;
  }
  languages["x-default"] = `${siteUrl}/${DEFAULT_LOCALE}${cleanSegment}`;

  return {
    canonical: `${siteUrl}/${activeLocale}${cleanSegment}`,
    languages,
  };
}

export interface PersonJsonLd {
  "@context": "https://schema.org";
  "@type": "Person";
  "@id": string;
  name: string;
  alternateName?: string | string[];
  url: string;
  image?: string;
  jobTitle?: string;
  description?: string;
  email?: string;
  affiliation?: Array<{ "@type": "Organization"; name: string }>;
  alumniOf: Array<{ "@type": "CollegeOrUniversity"; name: string }>;
  knowsAbout?: string[];
  sameAs?: string[];
}

export function buildPersonJsonLd(
  profile: SiteProfile,
  locale: Locale,
  siteUrl: string = getSiteUrl()
): PersonJsonLd {
  const normalizedSiteUrl = siteUrl.replace(/\/+$/, "");
  const alternateNames = (profile.alternateNames ?? [])
    .map((name) => name.trim())
    .filter(Boolean);
  const affiliations = (profile.affiliations ?? [])
    .map((org) => org.trim())
    .filter(Boolean);
  const knowsAbout = (profile.knowsAbout ?? [])
    .map((topic) => topic.trim())
    .filter(Boolean);

  const rawSameAs = [
    profile.linkedinUrl,
    profile.githubUrl,
    profile.scholarUrl,
    profile.orcidUrl,
    ...(profile.sameAsUrls ?? []),
  ];

  const sameAs: string[] = [];
  const seen = new Set<string>();
  for (const candidate of rawSameAs) {
    const normalized = normalizeHttpUrl(candidate);
    if (normalized && !seen.has(normalized)) {
      seen.add(normalized);
      sameAs.push(normalized);
    }
  }

  const jobTitle =
    profile.jobTitle?.trim() || resolveLocalizedText(profile.headline, locale);
  const description = buildMetaDescription(profile, locale);

  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${normalizedSiteUrl}/#person`,
    name: profile.fullName.trim(),
    ...(alternateNames.length === 1
      ? { alternateName: alternateNames[0] }
      : alternateNames.length > 1
        ? { alternateName: alternateNames }
        : {}),
    url: normalizedSiteUrl,
    ...(profile.headshotUrl
      ? { image: `${normalizedSiteUrl}/api/headshot` }
      : {}),
    ...(jobTitle ? { jobTitle } : {}),
    ...(description ? { description } : {}),
    ...(profile.email?.trim() ? { email: `mailto:${profile.email.trim()}` } : {}),
    ...(affiliations.length > 0
      ? {
          affiliation: affiliations.map((name) => ({
            "@type": "Organization",
            name,
          })),
        }
      : {}),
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
    ...(knowsAbout.length > 0 ? { knowsAbout } : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

export function buildProfileJsonLd(
  profile: SiteProfile,
  locale: Locale,
  siteUrl: string = getSiteUrl()
) {
  const normalizedSiteUrl = siteUrl.replace(/\/+$/, "");
  const headline = resolveLocalizedText(profile.headline, locale);

  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${normalizedSiteUrl}/${locale}#profilepage`,
    url: `${normalizedSiteUrl}/${locale}`,
    name: headline
      ? `${profile.fullName.trim()} — ${headline}`
      : profile.fullName.trim(),
    inLanguage: locale,
    mainEntity: {
      "@id": `${normalizedSiteUrl}/#person`,
    },
  };
}

export function buildBlogPostingJsonLd(
  post: BlogPost,
  profile: SiteProfile,
  locale: Locale,
  siteUrl: string = getSiteUrl()
) {
  const normalizedSiteUrl = siteUrl.replace(/\/+$/, "");
  const title = resolveLocalizedText(post.title, locale).trim();
  const excerpt = stripMarkdown(resolveLocalizedText(post.excerpt, locale));
  const topic = resolveLocalizedText(post.topic, locale).trim();
  const articleUrl = `${normalizedSiteUrl}/${locale}/blog/${encodeURIComponent(post.slug)}`;
  const publicCover = toPublicAssetUrl(post.imageUrl);
  const absoluteCover = publicCover
    ? publicCover.startsWith("http")
      ? publicCover
      : `${normalizedSiteUrl}${publicCover}`
    : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${articleUrl}#article`,
    url: articleUrl,
    mainEntityOfPage: articleUrl,
    headline: title,
    ...(excerpt ? { description: excerpt } : {}),
    ...(post.date ? { datePublished: post.date } : {}),
    ...(topic ? { articleSection: topic } : {}),
    ...(absoluteCover ? { image: absoluteCover } : {}),
    inLanguage: locale,
    author: {
      "@type": "Person",
      "@id": `${normalizedSiteUrl}/#person`,
      name: profile.fullName.trim() || "Guilherme Lima Moretti",
    },
  };
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
