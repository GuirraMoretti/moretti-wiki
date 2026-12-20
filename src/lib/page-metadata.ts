import type { Metadata } from "next";
import { isValidLocale, type NavKey } from "@/lib/i18n/config";
import { getDictionary, type Dictionary } from "@/lib/i18n/dictionaries";
import { buildLocaleAlternates, getSiteUrl } from "@/lib/seo";

type SubtitleKey = {
  [K in keyof Dictionary["pages"]]: Dictionary["pages"][K] extends string
    ? K
    : never;
}[keyof Dictionary["pages"]];

/**
 * `generateMetadata` for a top-level section page: its own title,
 * description, and canonical URL, instead of inheriting the home page's
 * canonical from the [locale] layout.
 */
export function sectionMetadata(
  navKey: NavKey,
  segment: `/${string}`,
  subtitleKey: SubtitleKey
) {
  return async function generateMetadata({
    params,
  }: {
    params: Promise<{ locale: string }>;
  }): Promise<Metadata> {
    const { locale } = await params;
    if (!isValidLocale(locale)) return {};
    const dictionary = getDictionary(locale);

    return {
      title: dictionary.nav[navKey],
      description: dictionary.pages[subtitleKey],
      alternates: buildLocaleAlternates(segment, locale, getSiteUrl()),
    };
  };
}
