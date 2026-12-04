import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Source_Sans_3 } from "next/font/google";
import { notFound, redirect } from "next/navigation";
import {
  ACTIVE_LOCALES,
  DEFAULT_LOCALE,
  isActiveLocale,
  isValidLocale,
  type Locale,
} from "@/lib/i18n/config";
import {
  getDictionary,
  resolveLocalizedText,
} from "@/lib/i18n/dictionaries";
import { getSiteProfile } from "@/lib/content/repository";
import {
  buildLocaleAlternates,
  buildPersonJsonLd,
  getSiteUrl,
  serializeJsonLd,
  stripMarkdown,
} from "@/lib/seo";
import { SiteShell } from "@/components/layout/SiteShell";
import "../globals.css";

export const revalidate = 60;

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  weight: ["300", "400", "600", "700", "900"],
  variable: "--font-source-sans",
  display: "swap",
});

const OG_LOCALE_MAP: Record<Locale, string> = {
  en: "en_US",
  pt: "pt_BR",
  es: "es_ES",
};

export function generateStaticParams() {
  return ACTIVE_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale) || !isActiveLocale(locale)) {
    return { title: "Not Found", robots: { index: false, follow: false } };
  }

  const [dictionary, profile] = await Promise.all([
    Promise.resolve(getDictionary(locale)),
    getSiteProfile(),
  ]);

  const siteUrl = getSiteUrl();
  const headline = resolveLocalizedText(profile.headline, locale);
  const bio = stripMarkdown(resolveLocalizedText(profile.bio, locale));
  const title = `${dictionary.site.name} — ${headline}`;

  const publicHeadshot = profile.headshotUrl
    ? `${siteUrl}/api/headshot`
    : undefined;
  const fallbackIcon =
    "data:image/svg+xml," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0f766e"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-size="26" font-weight="700">GM</text></svg>'
    );
  const siteIconUrl = profile.headshotUrl ? "/api/headshot" : fallbackIcon;

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: title,
      template: `%s | ${dictionary.site.name}`,
    },
    description: bio,
    icons: {
      icon: [{ url: siteIconUrl }],
      shortcut: [siteIconUrl],
      apple: [{ url: siteIconUrl }],
    },
    alternates: buildLocaleAlternates("", locale, siteUrl),
    openGraph: {
      type: "website",
      url: `${siteUrl}/${locale}`,
      siteName: profile.fullName,
      title,
      description: bio,
      locale: OG_LOCALE_MAP[locale],
      ...(publicHeadshot ? { images: [{ url: publicHeadshot }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: bio,
      ...(publicHeadshot ? { images: [publicHeadshot] } : {}),
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  if (!isActiveLocale(locale)) {
    redirect(`/${DEFAULT_LOCALE}`);
  }

  const profile = await getSiteProfile();
  const personJsonLd = buildPersonJsonLd(profile, locale, getSiteUrl());

  return (
    <html lang={locale} className={sourceSans.variable}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(personJsonLd) }}
        />
      </head>
      <body>
        <SiteShell locale={locale} profile={profile}>
          {children}
        </SiteShell>
      </body>
    </html>
  );
}
