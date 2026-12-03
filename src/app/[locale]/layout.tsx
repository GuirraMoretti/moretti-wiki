import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter } from "next/font/google";
import { notFound } from "next/navigation";
import { LOCALES, isValidLocale, type Locale } from "@/lib/i18n/config";
import {
  getDictionary,
  resolveLocalizedText,
} from "@/lib/i18n/dictionaries";
import { getSiteProfile } from "@/lib/content/repository";
import { buildLocaleAlternates, getSiteUrl } from "@/lib/seo";
import { SiteShell } from "@/components/layout/SiteShell";
import "../globals.css";

export const revalidate = 60;

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const OG_LOCALE_MAP: Record<Locale, string> = {
  en: "en_US",
  pt: "pt_BR",
  es: "es_ES",
};

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    return { title: "Not Found" };
  }

  const [dictionary, profile] = await Promise.all([
    Promise.resolve(getDictionary(locale)),
    getSiteProfile(),
  ]);

  const siteUrl = getSiteUrl();
  const headline = resolveLocalizedText(profile.headline, locale);
  const bio = resolveLocalizedText(profile.bio, locale);
  const title = `${dictionary.site.name} — ${headline}`;

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: title,
      template: `%s | ${dictionary.site.name}`,
    },
    description: bio,
    alternates: buildLocaleAlternates("", locale, siteUrl),
    openGraph: {
      type: "website",
      url: `${siteUrl}/${locale}`,
      siteName: profile.fullName,
      title,
      description: bio,
      locale: OG_LOCALE_MAP[locale],
      ...(profile.headshotUrl ? { images: [{ url: profile.headshotUrl }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: bio,
      ...(profile.headshotUrl ? { images: [profile.headshotUrl] } : {}),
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

  return (
    <html lang={locale} className={inter.variable}>
      <body>
        <SiteShell locale={locale}>{children}</SiteShell>
      </body>
    </html>
  );
}
