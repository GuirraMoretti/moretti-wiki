import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  Playfair_Display,
  Source_Sans_3,
  Source_Serif_4,
} from "next/font/google";
import { notFound, redirect } from "next/navigation";
import { Analytics } from "@vercel/analytics/next";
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
  buildMetaDescription,
  buildPersonJsonLd,
  getSiteUrl,
  serializeJsonLd,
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

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-source-serif",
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
  const displayName = profile.fullName.trim() || dictionary.site.name;
  const headline = resolveLocalizedText(profile.headline, locale).trim();
  const description = buildMetaDescription(profile, locale);
  const title = headline ? `${displayName} — ${headline}` : displayName;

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
      template: `%s | ${displayName}`,
    },
    ...(description ? { description } : {}),
    icons: {
      icon: [{ url: siteIconUrl }],
      shortcut: [siteIconUrl],
      apple: [{ url: siteIconUrl }],
    },
    alternates: buildLocaleAlternates("", locale, siteUrl),
    openGraph: {
      type: "website",
      url: `${siteUrl}/${locale}`,
      siteName: displayName,
      title,
      ...(description ? { description } : {}),
      locale: OG_LOCALE_MAP[locale],
      ...(publicHeadshot ? { images: [{ url: publicHeadshot }] } : {}),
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
    <html
      lang={locale}
      className={`${sourceSans.variable} ${playfairDisplay.variable} ${sourceSerif.variable}`}
    >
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
        <Analytics />
      </body>
    </html>
  );
}
